import 'server-only';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase-admin';
import { parseSubmission } from '@/lib/testimonial-submissions';
const ID=/^[A-Za-z0-9_-]{1,80}$/;
export type VerificationMethod='email-reply'|'student-record'|'client-record'|'direct-confirmation';
const methods:Record<VerificationMethod,string>={'email-reply':'Email reply from submitter','student-record':'Existing student record','client-record':'Existing client record','direct-confirmation':'Direct confirmation'};
export function verificationLabel(value:unknown):string {
 if(!value||typeof value!=='object')return 'Not checked';
 const v=value as Record<string,unknown>;
 if(v.state==='cleared')return 'Verification cleared';
 if(v.state!=='confirmed'||typeof v.method!=='string'||!Object.prototype.hasOwnProperty.call(methods,v.method))return 'Not checked';
 return `Admin confirmed · ${methods[v.method as VerificationMethod]}`;
}
export async function recordTestimonialVerification(id:string,method:unknown,confirmed:boolean,actor:string):Promise<boolean>{
 if(!ID.test(id)||!actor||!confirmed||typeof method!=='string'||(method!=='clear'&&!Object.prototype.hasOwnProperty.call(methods,method)))return false;
 const db=adminDb(),ref=db.collection('testimonialSubmissions').doc(id);
 return db.runTransaction(async tx=>{
  const snap=await tx.get(ref),raw=snap.data(),original=parseSubmission(raw);
  if(!snap.exists||!raw||!original||!['pending','approved','rejected'].includes(raw.status))return false;
  if((method==='student-record'&&original.audience!=='student')||(method==='client-record'&&original.audience!=='client'))return false;
  // This attests to a manual check only. It does not prove mailbox ownership, publish data or change moderation.
  const verification=method==='clear'?{state:'cleared',actor,checkedAt:FieldValue.serverTimestamp()}:{state:'confirmed',method,actor,checkedAt:FieldValue.serverTimestamp()};
  tx.update(ref,{identityVerification:verification});return true;
 });
}
