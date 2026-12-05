import 'server-only';
import {createHash,randomUUID} from 'node:crypto';
import {FieldPath,FieldValue} from 'firebase-admin/firestore';
import {adminDb,firebaseConfigured} from './firebase-admin';
import {getIntegrationOptions} from './integrations';
import {enabled} from './integration-config';
import {campaignConfig,validAudience,audienceEligible,validCampaignId,validSubscriberId,validUnsubscribeToken,unsubscribeToken,checkUnsubscribeToken} from './newsletter-campaign-policy';
import {analyticsSecret,providerId,providerKey} from './newsletter-event-policy';
import {newsletterEmail} from './newsletter-policy';
import {publishTime} from './publishing-policy';
const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
export async function unsubscribeCampaign(token:string){const secret=process.env.NEWSLETTER_CAMPAIGN_SECRET??'';if(!firebaseConfigured||(process.env.APP_ENV==='staging'||process.env.VERCEL_ENV==='preview')||!validUnsubscribeToken(token))return false;const ref=adminDb().collection('newsletterSubscribers').doc(token.split('.')[0]);return adminDb().runTransaction(async tx=>{const data=(await tx.get(ref)).data();if(!data||!checkUnsubscribeToken(token,data.unsubscribeHash,secret))return false;tx.update(ref,{status:'unsubscribed',unsubscribedAt:Date.now(),confirmHash:'',expiresAt:0});return true;});}
const DAY=86400000;
export const scheduledCampaignEnabled=()=>process.env.NEWSLETTER_SCHEDULED_ENABLED==='true'&&Boolean(campaignConfig())&&firebaseConfigured;
const senderFingerprint=(config:NonNullable<ReturnType<typeof campaignConfig>>)=>digest(JSON.stringify([config.from,config.address,config.origin,config.secret]));
const messageFingerprint=(d:Record<string,unknown>)=>digest(JSON.stringify(d.audience===undefined?[d.subject,d.body]:[d.subject,d.body,d.audience]));
function validDraft(d:Record<string,unknown>|undefined):d is Record<string,unknown>&{subject:string;body:string}{return Boolean(d&&typeof d.subject==='string'&&d.subject.trim()&&d.subject.length<=140&&!/[\r\n]/.test(d.subject)&&typeof d.body==='string'&&d.body.trim()&&d.body.length<=10000&&(d.audience===undefined||validAudience(d.audience)));}
export async function approveScheduledCampaign(id:string,date:unknown,time:unknown,actor:string,now=Date.now()){
 const config=campaignConfig(),at=publishTime(date,time,now);if(!scheduledCampaignEnabled()||!config||!validCampaignId(id)||!actor||actor.length>128||at===null||at>now+30*DAY)return false;
 const db=adminDb(),ref=db.collection('newsletterCampaignDrafts').doc(id);
 return db.runTransaction(async tx=>{const d=(await tx.get(ref)).data();if(!validDraft(d)||d.status!=='draft'||(typeof d.leaseUntil==='number'&&d.leaseUntil>now))return false;
 tx.update(ref,{scheduleAt:at,scheduleExpiresAt:at+30*DAY,scheduleApprovedBy:actor,scheduleApprovedAt:now,scheduleMessageHash:messageFingerprint(d),scheduleSenderHash:senderFingerprint(config),scheduleState:'approved'});return true;});
}
export async function cancelScheduledCampaign(id:string,now=Date.now()){
 if(!validCampaignId(id))return false;const db=adminDb(),ref=db.collection('newsletterCampaignDrafts').doc(id);
 return db.runTransaction(async tx=>{const d=(await tx.get(ref)).data();if(!d||typeof d.scheduleAt!=='number'||(typeof d.leaseUntil==='number'&&d.leaseUntil>now))return false;tx.update(ref,{scheduleAt:FieldValue.delete(),scheduleState:'paused'});return true;});
}
// Manual approval remains required unless an owner explicitly approved a bounded scheduled campaign.
export async function sendCampaignBatch(id:string,now=Date.now(),mode:'manual'|'scheduled'='manual'){
 const config=campaignConfig();if(!config||!firebaseConfigured||!validCampaignId(id)||(mode==='scheduled'&&!scheduledCampaignEnabled())||!enabled(await getIntegrationOptions(),'email'))return 'disabled';
 const db=adminDb(),campaign=db.collection('newsletterCampaignDrafts').doc(id),claim=randomUUID(),fingerprint=senderFingerprint(config);
 const run=await db.runTransaction(async tx=>{const d=(await tx.get(campaign)).data();if(!d)return null;if(!validDraft(d)||!['draft','running'].includes(String(d.status))){if(mode==='scheduled'&&typeof d.scheduleAt==='number')tx.update(campaign,{scheduleAt:FieldValue.delete(),scheduleState:'review-required'});return null;}
 if(mode==='manual'&&typeof d.scheduleAt==='number')return null;
 if(mode==='scheduled'){if(typeof d.scheduleAt!=='number'||d.scheduleAt>now||d.scheduleState!=='approved')return null;if(typeof d.scheduleExpiresAt!=='number'||d.scheduleExpiresAt<now||typeof d.scheduleApprovedAt!=='number'||!Number.isFinite(d.scheduleApprovedAt)||d.scheduleApprovedAt>now||d.scheduleMessageHash!==messageFingerprint(d)||d.scheduleSenderHash!==fingerprint){tx.update(campaign,{scheduleAt:FieldValue.delete(),scheduleState:'review-required'});return null;}}
 if(d.status==='running'&&(d.senderFingerprint!==fingerprint||(d.runMessageHash!==undefined&&d.runMessageHash!==messageFingerprint(d))||typeof d.cutoff!=='number'||!Number.isFinite(d.cutoff))){if(mode==='scheduled')tx.update(campaign,{scheduleAt:FieldValue.delete(),scheduleState:'review-required'});return null;}
 if(typeof d.leaseUntil==='number'&&d.leaseUntil>now)return null;
 const cutoff=d.status==='draft'?(mode==='scheduled'?Number(d.scheduleApprovedAt):now):Number(d.cutoff),cursor=validSubscriberId(d.cursor)?d.cursor:'';
 tx.update(campaign,{status:'running',cutoff,senderFingerprint:fingerprint,runMessageHash:messageFingerprint(d),claim,leaseUntil:now+120000,...(mode==='scheduled'?{scheduleAt:(Math.floor(now/DAY)+1)*DAY}: {})});return {subject:d.subject as string,body:d.body as string,cutoff,cursor,audience:d.audience};});
 if(!run)return 'blocked';
 let cursor=run.cursor,reviewRequired=false;
 try{
  const col=db.collection('newsletterSubscribers'),base=col.where('status','==','active').orderBy(FieldPath.documentId());
  const batch=await (cursor?base.startAfter(cursor):base).limit(3).get();
  for(const row of batch.docs){const subscriberId=row.id;if(!validSubscriberId(subscriberId)){throw Error('Invalid subscriber record');}const delivery=campaign.collection('deliveries').doc(subscriberId),subscriber=col.doc(subscriberId);
   const recipient=await db.runTransaction(async tx=>{const [c,s,prior]=await Promise.all([tx.get(campaign),tx.get(subscriber),tx.get(delivery)]),d=s.data();if(c.data()?.claim!==claim||c.data()?.status!=='running')throw Error('Campaign changed');if(prior.exists){if(['sending','needs-review','failed'].includes(String(prior.data()?.state)))reviewRequired=true;return null;}if(!d||d.status!=='active'||!audienceEligible(run.audience,d.confirmedAt,run.cutoff)||!validSubscriberId(d.unsubscribeHash)||typeof d.email!=='string'||newsletterEmail(d.email)!==d.email)return null;
   tx.create(delivery,{state:'sending',createdAt:Date.now()});return {email:d.email as string,version:d.unsubscribeHash as string};});
   if(recipient){let state='needs-review',providerStatus=0,messageKey='';try{const latest=(await subscriber.get()).data();if(latest?.status!=='active'||latest.unsubscribeHash!==recipient.version){state='suppressed';}else{
    const token=unsubscribeToken(subscriberId,recipient.version,config.secret),url=`${config.origin}/api/newsletter/unsubscribe?token=${token}`;
    const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${config.key}`,'Content-Type':'application/json','Idempotency-Key':`newsletter/${id}/${subscriberId}`},body:JSON.stringify({from:config.from,to:recipient.email,subject:run.subject,...(analyticsSecret()?{tags:[{name:'category',value:'website_newsletter_v12'}]}:{}),text:`${run.body}\n\n${config.address}\nUnsubscribe: ${url}`,headers:{'List-Unsubscribe':`<${url}>`,'List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(7000)});providerStatus=response.status;if(response.ok){const b=await response.json();state=typeof b?.id==='string'&&b.id?'accepted':'needs-review';if(state==='accepted'&&analyticsSecret()&&providerId(b.id))messageKey=providerKey(b.id);}else state=providerStatus>=400&&providerStatus<500?'failed':'needs-review';
   }}catch{/* unknown delivery is never sent again automatically */}
   if(state==='failed'||state==='needs-review')reviewRequired=true;
   await db.runTransaction(async tx=>{if((await tx.get(delivery)).data()?.state==='sending'){let linkedKey=messageKey;if(linkedKey){const mapping=db.collection('newsletterProviderMessages').doc(messageKey),prior=await tx.get(mapping);if(!prior.exists)tx.create(mapping,{campaignId:id,subscriberId});else if(prior.data()?.campaignId!==id||prior.data()?.subscriberId!==subscriberId)linkedKey='';}tx.update(delivery,{state,providerStatus,finishedAt:Date.now(),...(linkedKey?{providerKey:linkedKey}:{})});}});}
   cursor=subscriberId;if(mode==='scheduled'&&reviewRequired)break;
  }
  await db.runTransaction(async tx=>{if((await tx.get(campaign)).data()?.claim===claim)tx.update(campaign,{cursor,status:batch.size<3&&(mode==='manual'||!reviewRequired)?'complete':'running',leaseUntil:0,claim:'',updatedAt:Date.now(),...(mode==='scheduled'&&(batch.size<3||reviewRequired)?{scheduleAt:FieldValue.delete(),scheduleState:reviewRequired?'review-required':'complete'}:{})});});return reviewRequired&&mode==='scheduled'?'review-required':batch.size<3?'complete':'batch-complete';
 }catch{await db.runTransaction(async tx=>{if((await tx.get(campaign)).data()?.claim===claim)tx.update(campaign,{cursor,leaseUntil:0,claim:'',updatedAt:Date.now(),...(mode==='scheduled'?{scheduleAt:FieldValue.delete(),scheduleState:'review-required'}:{})});}).catch(()=>{});return 'unavailable';}
}

// One bounded batch per invocation. Lease and due-date advancement prevent same-day duplicate dispatch.
export async function runScheduledCampaign(now=Date.now()){
 if(!scheduledCampaignEnabled())return 'disabled';
 const due=await adminDb().collection('newsletterCampaignDrafts').where('scheduleAt','<=',now).orderBy('scheduleAt').limit(1).get();
 return due.empty?'idle':sendCampaignBatch(due.docs[0].id,now,'scheduled');
}
