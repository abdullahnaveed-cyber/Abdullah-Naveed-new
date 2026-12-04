import {randomUUID} from 'node:crypto';
import {FieldValue} from 'firebase-admin/firestore';
import {adminDb} from './firebase-admin';
import {crmFields} from './lead-crm';
import {ACTIVITY_LIMIT,readLeadActivity,type validateActivityForm} from './lead-activity-policy';
export async function appendLeadActivity(input:NonNullable<ReturnType<typeof validateActivityForm>>,actor:string){
 if(!actor||actor.length>128)throw Error('Invalid actor');
 const db=adminDb(),ref=db.collection('leads').doc(input.id);
 const event={id:randomUUID(),channel:input.channel,direction:input.direction,note:input.note,at:new Date().toISOString(),actor};
 return db.runTransaction(async tx=>{
  const doc=await tx.get(ref);if(!doc.exists)return 'missing' as const;
  const current=doc.data()??{};if(crmFields(current).crmRevision!==input.revision)return 'conflict' as const;
  const history=readLeadActivity(current.communicationHistory);
  // Do not silently discard older records. The admin must clear the log explicitly.
  if(history.length>=ACTIVITY_LIMIT)return 'activity-full' as const;
  tx.update(ref,{communicationHistory:[event,...history],crmRevision:randomUUID(),crmUpdatedAt:FieldValue.serverTimestamp()});return 'activity-saved' as const;
 });
}
export async function clearLeadActivity(id:string,revision:string){
 const db=adminDb(),ref=db.collection('leads').doc(id);
 return db.runTransaction(async tx=>{
  const doc=await tx.get(ref);if(!doc.exists)return 'missing' as const;
  if(crmFields(doc.data()??{}).crmRevision!==revision)return 'conflict' as const;
  tx.update(ref,{communicationHistory:[],crmRevision:randomUUID(),crmUpdatedAt:FieldValue.serverTimestamp()});return 'activity-cleared' as const;
 });
}
