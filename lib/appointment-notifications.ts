// Server-only. Persist notification state separately from the booking decision.
import { randomUUID } from 'node:crypto';
import { adminDb } from './firebase-admin';
import { getIntegrationOptions } from './integrations';
import { enabled } from './integration-config';
import { timeLabel } from './appointment-config';
import { type Appointment, type AppointmentNotification, type Slot } from './appointments';
const format=(s:Slot)=>`${s.date} · ${timeLabel(s.start)}–${timeLabel(s.end)} PKT (UTC+5)`;
export function clientEmail(a:Appointment,n:AppointmentNotification){
 const common=`Hello ${a.name},\n\n`;const ref=`\n\nReference: ${a.id}\nAbdullah Naveed`;const note=n.note?`\n\nMessage from the team: ${n.note}`:'';
 const messages={approved:{subject:'Your free consultation is confirmed',text:`Your appointment has been approved.\nConfirmed time: ${format(a)}.\nPlease reply to this email if you need to make changes or arrange the call.`},declined:{subject:'Update on your consultation request',text:`Unfortunately, we cannot approve your requested appointment (${format(a)}). You may submit another request or reply to this email.`},cancelled:{subject:'Your consultation has been cancelled',text:`Your appointment for ${format(a)} is cancelled. Please reply if you would like to arrange another time.`},proposed:{subject:'Alternative time proposed for your consultation',text:`We need to change the requested or previously confirmed time.\nPrevious time: ${format(a.previousSlot??a)}.\nProposed time: ${format(a)}.\nThe previous time is no longer reserved. Please reply to accept or suggest an alternative. The new time is not confirmed until we approve it and send a confirmation email.`}};
 const m=messages[n.kind];return {subject:m.subject,text:common+m.text+note+ref};
}
// A queued confirmation must still belong to a confirmed appointment.
export function notificationMatchesStatus(a:Appointment,n:AppointmentNotification){
 return (n.kind==='approved'&&a.status==='confirmed')||(n.kind==='proposed'&&a.status==='pending'&&a.proposed===true)||((n.kind==='declined'||n.kind==='cancelled')&&a.status==='cancelled');
}
export async function notifyAppointment(id:string,version:string){
 const db=adminDb(),ref=db.collection('appointments').doc(id),now=Date.now(),attemptId=randomUUID();
 let claimed:Appointment|null=null;
 try{
  claimed=await db.runTransaction(async tx=>{const doc=await tx.get(ref);if(!doc.exists)return null;const a=doc.data() as Appointment,n=a.notification;if(!n||!notificationMatchesStatus(a,n)||n.version!==version||n.state==='accepted'||(n.state==='sending'&&(n.leaseUntil??0)>now))return null;
   // Resend retains idempotency keys for 24h. Do not blindly retry an ambiguous send after that window.
   if(n.firstAttemptAt&&now-n.firstAttemptAt>=23*3600000)return null;
   const next:AppointmentNotification={...n,state:'sending',leaseUntil:now+120000,attemptId};tx.update(ref,{notification:next});return {...a,notification:next};});
  if(!claimed?.notification)return;
  const a=claimed,n=claimed.notification!;let result:AppointmentNotification={...n,state:'failed',leaseUntil:0};
  try{const opts=await getIntegrationOptions(),key=process.env.RESEND_API_KEY,from=process.env.CONTACT_FROM_EMAIL,replyTo=process.env.CONTACT_TO_EMAIL;
   if(!enabled(opts,'email')||!key||!from||!replyTo){result={...result,state:'not_configured'};}
   else{
    // Record the first provider attempt before sending, including when the process is interrupted.
    const firstAttemptAt=n.firstAttemptAt??Date.now();result={...result,firstAttemptAt};
    const owned=await db.runTransaction(async tx=>{const d=await tx.get(ref);const current=d.data() as Appointment|undefined,latest=current?.notification;if(!current||!latest||!notificationMatchesStatus(current,latest)||latest.version!==version||latest.attemptId!==attemptId)return false;tx.update(ref,{notification:{...latest,firstAttemptAt}});return true;});if(!owned)return;
    const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json','Idempotency-Key':`appointment/${id}/${version}`},signal:AbortSignal.timeout(7000),body:JSON.stringify({from,to:a.email,reply_to:replyTo,...clientEmail(a,n)})});
    if(response.ok){const body=await response.json();if(typeof body.id==='string'&&body.id)result={...result,state:'accepted',providerId:body.id};}
   }
  }catch{console.error('Appointment notification not verified');}
  await db.runTransaction(async tx=>{const d=await tx.get(ref);const latest=d.data()?.notification as AppointmentNotification|undefined;if(latest?.version===version&&latest.attemptId===attemptId)tx.update(ref,{notification:result});});
 }catch{console.error('Appointment notification status unavailable');}
}
