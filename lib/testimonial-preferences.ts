import 'server-only';
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {FieldValue} from 'firebase-admin/firestore';
import {adminDb,firebaseConfigured} from './firebase-admin';
import {newsletterEmail,validNewsletterCode} from './newsletter-policy';
import {parseSubmission} from './testimonial-submissions';
import {getIntegrationOptions} from './integrations';
import {enabled} from './integration-config';
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
export const validReviewReference=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
export const testimonialPreferencesEnabled=()=>firebaseConfigured&&process.env.TESTIMONIAL_PREFERENCES_ENABLED==='true'&&(process.env.APP_ENV!=='staging'&&process.env.VERCEL_ENV!=='preview');
export async function requestReviewCode(id:string,email:string,now=Date.now()){
 if(!testimonialPreferencesEnabled()||!validReviewReference(id)||newsletterEmail(email)!==email)return false;
 const key=process.env.RESEND_API_KEY,from=process.env.CONTACT_FROM_EMAIL;if(!key||!from||!enabled(await getIntegrationOptions(),'email'))return false;
 const code=randomBytes(16).toString('hex'),db=adminDb(),ref=db.collection('testimonialSubmissions').doc(id);
 const claimed=await db.runTransaction(async tx=>{const raw=(await tx.get(ref)).data(),data=parseSubmission(raw);if(!data||!raw||data.email!==email||raw.status==='withdrawn'||(typeof raw.preferenceRequestedAt==='number'&&now-raw.preferenceRequestedAt<3600000))return false;
 tx.update(ref,{preferenceCodeHash:hash(code),preferenceRequestedAt:now,preferenceCodeExpires:now+30*60000});return true;});
 if(!claimed)return true;
 try{const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:email,subject:'Testimonial preferences code',text:`Use this code on the website testimonial preferences page to verify your mailbox or withdraw your feedback: ${code}\nReference: ${id}\nExpires in 30 minutes. Ignore if not requested.`}),signal:AbortSignal.timeout(7000)});return response.ok;}catch{return false;}
}
export async function applyReviewCode(id:string,email:string,code:string,action:'verify'|'withdraw',now=Date.now()){
 if(!testimonialPreferencesEnabled()||!validReviewReference(id)||newsletterEmail(email)!==email||!validNewsletterCode(code)||!['verify','withdraw'].includes(action))return false;
 const db=adminDb(),ref=db.collection('testimonialSubmissions').doc(id),pub=db.collection('testimonials').doc('submission-'+id);
 return db.runTransaction(async tx=>{const raw=(await tx.get(ref)).data(),data=parseSubmission(raw);if(!raw||!data||data.email!==email||raw.status==='withdrawn'||typeof raw.preferenceCodeExpires!=='number'||now>=raw.preferenceCodeExpires||typeof raw.preferenceCodeHash!=='string'||!/^[a-f0-9]{64}$/.test(raw.preferenceCodeHash)||!timingSafeEqual(Buffer.from(raw.preferenceCodeHash,'hex'),Buffer.from(hash(code),'hex')))return false;
 const current=action==='withdraw'?await tx.get(pub):null;
 const patch={emailVerifiedAt:now,preferenceCodeHash:FieldValue.delete(),preferenceCodeExpires:FieldValue.delete()};
 if(action==='withdraw'){if(current?.exists)tx.delete(pub);tx.update(ref,{...patch,status:'withdrawn',photoPrivate:true,image:FieldValue.delete(),videoUrl:FieldValue.delete(),videoConsent:FieldValue.delete(),withdrawnAt:FieldValue.serverTimestamp(),withdrawnBy:'self-service'});}else tx.update(ref,patch);
 return true;});
}
