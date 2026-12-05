import 'server-only';
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {adminDb,firebaseConfigured} from './firebase-admin';
import {NEWSLETTER_CONSENT,newsletterEmail,validNewsletterCode} from './newsletter-policy';
import {getIntegrationOptions} from './integrations';
import {enabled} from './integration-config';
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const equals=(a:unknown,b:string)=>typeof a==='string'&&/^[a-f0-9]{64}$/.test(a)&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));
export const newsletterEnabled=()=>firebaseConfigured&&process.env.NEWSLETTER_ENABLED==='true'&&(process.env.APP_ENV!=='staging'&&process.env.VERCEL_ENV!=='preview');
const refFor=(email:string)=>adminDb().collection('newsletterSubscribers').doc(hash(email));
export async function requestNewsletter(email:string,now=Date.now()){
 if(!newsletterEnabled()||newsletterEmail(email)!==email)return false;
 const key=process.env.RESEND_API_KEY,from=process.env.CONTACT_FROM_EMAIL;
 if(!key||!from||!enabled(await getIntegrationOptions(),'email'))return false;
 const confirm=randomBytes(16).toString('hex'),unsubscribe=randomBytes(16).toString('hex'),ref=refFor(email);
 const claimed=await adminDb().runTransaction(async tx=>{
  const old=(await tx.get(ref)).data();
  if(old?.status==='active'||(typeof old?.requestedAt==='number'&&now-old.requestedAt<3600000))return false;
  tx.set(ref,{email,status:'pending',consentVersion:NEWSLETTER_CONSENT,requestedAt:now,confirmHash:hash(confirm),unsubscribeHash:hash(unsubscribe),expiresAt:now+86400000});return true;
 });
 if(!claimed)return true;
 try{
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:email,subject:'Confirm your newsletter subscription',text:`You requested the website newsletter. Open the website Newsletter page, enter your email and this confirmation code: ${confirm}\n\nThis code expires in 24 hours. Save this separate unsubscribe code: ${unsubscribe}\nYou can use it on the Newsletter page at any time. If you did not request this, ignore this email.`}),signal:AbortSignal.timeout(7000)});
  return response.ok;
 }catch{return false;}
}
export async function updateNewsletter(email:string,action:'confirm'|'unsubscribe',code:string,now=Date.now()){
 if(!firebaseConfigured||newsletterEmail(email)!==email||!validNewsletterCode(code)||(process.env.APP_ENV==='staging'||process.env.VERCEL_ENV==='preview'))return false;
 if(action==='confirm'&&!newsletterEnabled())return false;
 const ref=refFor(email);
 return adminDb().runTransaction(async tx=>{
  const d=(await tx.get(ref)).data();if(!d)return false;
  if(action==='confirm'){
   if(d.status!=='pending'||typeof d.expiresAt!=='number'||now>=d.expiresAt||!equals(d.confirmHash,hash(code)))return false;
   tx.update(ref,{status:'active',confirmedAt:now,confirmHash:'',expiresAt:0});return true;
  }
  if(!['pending','active','unsubscribed'].includes(d.status)||!equals(d.unsubscribeHash,hash(code)))return false;
  tx.update(ref,{status:'unsubscribed',unsubscribedAt:now,confirmHash:'',expiresAt:0});return true;
 });
}
