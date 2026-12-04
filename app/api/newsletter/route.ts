import {NextResponse} from 'next/server';
import {consumeQuota,readBoundedJson} from '@/lib/request-security';
import {newsletterInput} from '@/lib/newsletter-policy';
import {requestNewsletter,updateNewsletter,newsletterEnabled} from '@/lib/newsletter-store';
export const runtime='nodejs';
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(req:Request){
 const input=await readBoundedJson(req,2048);if(!input.ok)return reply({error:input.error},input.status);
 const data=newsletterInput(input.value);if(!data)return reply({error:'Check the email, consent or code.'},400);
 if(data.action!=='unsubscribe'&&!newsletterEnabled())return reply({error:'Newsletter subscriptions are currently unavailable.'},503);
 const quota=await consumeQuota('newsletter',req);if(!quota.allowed)return reply({error:'Please try again later.'},quota.status);
 try{
  if(data.action==='subscribe'){await requestNewsletter(data.email);return reply({message:'If eligible, a confirmation email will be sent. Check your inbox or try again later.'});}
  const ok=await updateNewsletter(data.email,data.action,data.code);
  return ok?reply({message:data.action==='confirm'?'Subscription confirmed.':'Subscription cancelled.'}):reply({error:'Invalid or expired code.'},400);
 }catch{return reply({error:'Request unavailable. Please try again later.'},503);}
}
