import {createHash,randomUUID} from 'node:crypto';
import {adminDb} from './firebase-admin';
import {todayKarachi} from './lead-crm';
import {workflows} from './automation-policy';
import {MAX_CUSTOM_WORKFLOWS} from './custom-automation-policy';
import {digestLines,digestRetryAllowed,readDigest,retryableDigestStatus,DIGEST_LEASE_MS,DIGEST_MAX_ATTEMPTS,type Digest} from './automation-digest-policy';
const collection='automationEmailDigests';
export function digestConfigured(){return process.env.AUTOMATION_DAILY_ENABLED==='true'&&process.env.AUTOMATION_EMAIL_ENABLED==='true'&&(process.env.APP_ENV!=='staging'&&process.env.VERCEL_ENV!=='preview')&&Boolean(process.env.RESEND_API_KEY&&process.env.CONTACT_FROM_EMAIL&&process.env.CONTACT_TO_EMAIL);}
async function emailConfig(){
 if(!digestConfigured())return null;
 const key=process.env.RESEND_API_KEY!,from=process.env.CONTACT_FROM_EMAIL!.trim(),to=process.env.CONTACT_TO_EMAIL!.trim();
 // One preconfigured admin recipient, no user-controlled URL, address or message body.
 if(!from||/[\r\n]/.test(from)||!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(to)||/[\s,;]/.test(to))return null;
 const opts=(await adminDb().collection('settings').doc('integrations').get()).data();
 if(opts?.enabled?.email===false)return null;
 return {key,from,to,hash:createHash('sha256').update(JSON.stringify([from,to])).digest('hex')};
}
export async function readTodayDigest(now=new Date()){return readDigest((await adminDb().collection(collection).doc(todayKarachi(now)).get()).data());}
export async function prepareDailyDigest(now=new Date()){
 const config=await emailConfig();if(!config)return 'disabled';
 const db=adminDb(),day=todayKarachi(now),ref=db.collection(collection).doc(day);
 if((await ref.get()).exists)return 'exists';
 const custom=await db.collection('customAutomationSettings').limit(MAX_CUSTOM_WORKFLOWS).get();
 const [templateRuns,customRuns]=await Promise.all([
  Promise.all(workflows.map(k=>db.collection('automationRuns').doc(`${day}-${k}`).get())),
  Promise.all(custom.docs.map(d=>db.collection('customAutomationRuns').doc(`${day}--${d.id}`).get()))
 ]);
 const lines=digestLines(day,templateRuns.map(d=>d.data()),customRuns.map(d=>d.data()));
 const data:Digest={state:lines.length?'pending':'no-alerts',createdMs:now.getTime(),attempts:0,leaseUntil:0,claim:'',text:lines.length?`Scheduled automation checks · ${day} (PKT)\n\n${lines.join('\n')}\n\nReview private details in Admin → Automation Studio.`:'',configHash:config.hash,reason:''};
 return db.runTransaction(async tx=>{if((await tx.get(ref)).exists)return 'exists';tx.create(ref,data);return data.state;});
}
export async function deliverTodayDigest(now=new Date()){
 const config=await emailConfig();if(!config)return 'disabled';
 const db=adminDb(),day=todayKarachi(now),ref=db.collection(collection).doc(day),claim=randomUUID(),stamp=now.getTime();
 const result=await db.runTransaction(async tx=>{
  const d=readDigest((await tx.get(ref)).data());if(!d)return {state:'missing' as const};
  if(!digestRetryAllowed(d,stamp))return {state:d.state==='sending'&&d.leaseUntil>stamp?'busy' as const:d.state==='accepted'||d.state==='no-alerts'||d.state==='failed'?d.state:'expired' as const};
  if(d.configHash!==config.hash)return {state:'configuration-changed' as const};
  tx.update(ref,{state:'sending',claim,attempts:d.attempts+1,leaseUntil:stamp+DIGEST_LEASE_MS,reason:''});
  return {state:'claimed' as const,text:d.text,attempts:d.attempts+1};
 });
 if(result.state!=='claimed')return result.state;
 let state:'accepted'|'retry'|'failed'='retry',reason='network';
 try{
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${config.key}`,'Content-Type':'application/json','Idempotency-Key':`website-automation-digest/${day}`},signal:AbortSignal.timeout(7000),body:JSON.stringify({from:config.from,to:config.to,subject:`Website automation digest · ${day}`,text:result.text})});
  if(response.ok){const body:unknown=await response.json();const id=body&&typeof body==='object'?(body as Record<string,unknown>).id:undefined;state=typeof id==='string'&&id.length>0?'accepted':'retry';reason=state==='accepted'?'':'Unverified provider response';}else{state=retryableDigestStatus(response.status)?'retry':'failed';reason=`HTTP ${response.status}`;}
 }catch{/* Do not persist provider responses or credentials. */}
 if(state==='retry'&&result.attempts>=DIGEST_MAX_ATTEMPTS)state='failed';
 return db.runTransaction(async tx=>{const current=readDigest((await tx.get(ref)).data());if(!current||current.claim!==claim||current.state!=='sending')return 'busy';tx.update(ref,{state,reason,leaseUntil:0,claim:''});return state;});
}
