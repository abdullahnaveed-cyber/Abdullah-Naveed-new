import 'server-only';
import {createHash,randomUUID} from 'node:crypto';
import {FieldValue,type Transaction} from 'firebase-admin/firestore';
import {adminDb} from './firebase-admin';
import {outboundConfig,validOutboundId} from './outbound-policy';
const fingerprint=(url:string)=>createHash('sha256').update(url).digest('hex');
export function queueOutbound(tx:Transaction,runId:string,workflowId:string,revision:string,now:number){const url=outboundConfig();if(!url||!validOutboundId(runId))return;tx.create(adminDb().collection('automationOutbox').doc(runId),{workflowId,revision,endpointHash:fingerprint(url),state:'pending',attempts:0,dueAt:now,createdAt:now});}
export async function deliverOutbound(id:string,now=Date.now()){
 const url=outboundConfig();if(!url||!validOutboundId(id))return 'disabled';const db=adminDb(),ref=db.collection('automationOutbox').doc(id),claim=randomUUID();
 const job=await db.runTransaction(async tx=>{const d=(await tx.get(ref)).data();if(!d||!['pending','retry'].includes(d.state)||typeof d.dueAt!=='number'||d.dueAt>now)return null;
 if(typeof d.workflowId!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(d.workflowId)||typeof d.attempts!=='number'||d.attempts>=3||d.endpointHash!==fingerprint(url)){tx.update(ref,{state:'blocked',dueAt:FieldValue.delete()});return null;}
 const workflow=(await tx.get(db.collection('customAutomationSettings').doc(d.workflowId))).data();if(!workflow||workflow.revision!==d.revision||workflow.outboundEnabled!==true){tx.update(ref,{state:'blocked',dueAt:FieldValue.delete()});return null;}
 // No automatic retry after an uncertain delivery. A crash leaves a visible sending record.
 tx.update(ref,{state:'sending',claim,attempts:d.attempts+1,dueAt:FieldValue.delete(),attemptedAt:now});return {attempts:d.attempts+1};});
 if(!job)return 'skipped';let state='needs-review',status=0;
 try{const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':id},body:JSON.stringify({event:'workflow.attention',eventId:id}),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(7000)});status=response.status;state=response.ok?'accepted':status===429&&job.attempts<3?'retry':status>=400&&status<500?'failed':'needs-review';}catch{/* unknown delivery; never auto-repeat */}
 await db.runTransaction(async tx=>{const d=(await tx.get(ref)).data();if(d?.claim!==claim||d.state!=='sending')return;tx.update(ref,{state,httpStatus:status,finishedAt:Date.now(),claim:FieldValue.delete(),...(state==='retry'?{dueAt:Date.now()+3600000}:{})});});return state;
}
export async function runOutboundQueue(now=Date.now()){if(!outboundConfig())return {enabled:false,processed:0,failed:0};const jobs=await adminDb().collection('automationOutbox').where('dueAt','<=',now).orderBy('dueAt').limit(5).get();let processed=0,failed=0;for(const job of jobs.docs){try{await deliverOutbound(job.id,now);processed++;}catch{failed++;}}return {enabled:true,processed,failed};}

// Human acknowledgement of a terminal ambiguous result, or a sending claim abandoned
// for at least 15 minutes. No new network action; preserve state and delivery history.
export async function acknowledgeOutboundReview(id:string,actor:string,now=Date.now()){
 if(!validOutboundId(id)||typeof actor!=='string'||!actor||actor.length>128||!Number.isFinite(now))return false;
 const db=adminDb(),ref=db.collection('automationOutbox').doc(id);
 return db.runTransaction(async tx=>{
  const d=(await tx.get(ref)).data();if(!d||d.reviewedAt!=null)return false;
  const stale=d.state==='sending'&&typeof d.attemptedAt==='number'&&Number.isFinite(d.attemptedAt)&&now-d.attemptedAt>=15*60000;
  if(d.state!=='needs-review'&&!stale)return false;
  tx.update(ref,{reviewedAt:now,reviewedBy:actor});return true;
 });
}
