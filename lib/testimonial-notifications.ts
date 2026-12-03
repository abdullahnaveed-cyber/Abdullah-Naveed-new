import 'server-only';
import {randomUUID,createHash} from 'node:crypto';
import {adminDb} from './firebase-admin';
import {getIntegrationOptions} from './integrations';
import {enabled} from './integration-config';
import {parseSubmission} from './testimonial-submissions';
const ID=/^[A-Za-z0-9_-]{1,80}$/;
export type ReviewMailState='sending'|'accepted'|'failed'|'expired';
export type ReviewMailResult=ReviewMailState|'blocked'|'not-configured';
export async function sendTestimonialReviewMail(id:string,actor:string,verified:boolean):Promise<ReviewMailResult>{
 if(!ID.test(id)||!actor||!verified)return 'blocked';
 const key=process.env.RESEND_API_KEY,from=process.env.CONTACT_FROM_EMAIL,replyTo=process.env.CONTACT_TO_EMAIL;
 if(!key||!from||!replyTo||!enabled(await getIntegrationOptions(),'email'))return 'not-configured';
 const db=adminDb(),ref=db.collection('testimonialSubmissions').doc(id),now=Date.now(),attemptId=randomUUID();
 const claimed=await db.runTransaction(async tx=>{
  const snap=await tx.get(ref),raw=snap.data(),original=parseSubmission(raw);
  if(!raw||!original||original.reviewEmail!==true||!['approved','rejected'].includes(raw.status))return {state:'blocked' as const};
  const old=raw.reviewMail;
  if(old?.state==='accepted')return {state:'accepted' as const};
  if(old?.state==='sending'&&old.leaseUntil>now)return {state:'sending' as const};
  if(old?.firstAttemptAt&&now-old.firstAttemptAt>=23*3600000)return {state:'expired' as const};
  if(old?.decision&&old.decision!==raw.status)return {state:'blocked' as const};
  // Freeze the decision and provider request configuration for safe retry. No photo or feedback text is transmitted.
  const payload={from,to:original.email,reply_to:replyTo,subject:'Your testimonial review is complete',text:raw.status==='approved'?'Thank you for sharing your feedback. Your testimonial has been approved. You may reply to this email with any privacy or publication requests.':'Thank you for sharing your feedback. Your testimonial has been reviewed and will not be published. You may reply to this email with any questions.'};
  const firstAttemptAt=old?.firstAttemptAt??now;
  if(old?.payloadHash){if(createHash('sha256').update(JSON.stringify(payload)).digest('hex')!==old.payloadHash)return {state:'blocked' as const};}
  const payloadHash=createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  const mail={state:'sending' as const,attemptId,firstAttemptAt,leaseUntil:now+120000,decision:raw.status,payloadHash,actor};
  tx.update(ref,{reviewMail:mail});return {state:'claimed' as const,payload,mail};
 });
 if(claimed.state!=='claimed')return claimed.state;
 let state:'accepted'|'failed'='failed',providerId='';
 try{
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json','Idempotency-Key':`testimonial-review/${id}`},body:JSON.stringify(claimed.payload),signal:AbortSignal.timeout(7000)});
  if(response.ok){const body=await response.json();if(typeof body.id==='string'&&body.id){state='accepted';providerId=body.id;}}
 }catch{/* keep an ambiguous attempt retryable only inside the provider window */}
 await db.runTransaction(async tx=>{const raw=(await tx.get(ref)).data();if(raw?.reviewMail?.attemptId===attemptId)tx.update(ref,{reviewMail:{...claimed.mail,state,leaseUntil:0,...(providerId?{providerId}:{})}});});
 return state;
}
