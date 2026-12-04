import {FieldValue} from 'firebase-admin/firestore';
import {randomUUID} from 'node:crypto';
import {adminDb} from './firebase-admin';
import {crmFields,leadStatuses,validLeadId,validStatus,type LeadStatus} from './lead-crm';
export const PIPELINE_LIMIT=15;
export async function readPipeline(){
 const col=adminDb().collection('leads');
 return Promise.all(leadStatuses.map(async status=>{
   const base=col.where('status','==',status);
   const [count,snapshot]=await Promise.all([base.count().get(),base.orderBy('createdAt','desc').limit(PIPELINE_LIMIT).get()]);
   return {status,count:count.data().count,docs:snapshot.docs};
 }));
}
export async function moveLeadStage({id,status,revision}:{id:string;status:LeadStatus;revision:string},actor:string){
 if(!validLeadId(id)||!validStatus(status)||!actor||typeof revision!=='string'||revision.length>80)throw Error('Invalid stage change');
 const db=adminDb(),ref=db.collection('leads').doc(id),event=db.collection('leadStageEvents').doc();
 return db.runTransaction(async tx=>{
   const doc=await tx.get(ref);if(!doc.exists)return 'missing' as const;
   const current=crmFields(doc.data()??{});if(current.crmRevision!==revision)return 'conflict' as const;
   if(current.status===status)return 'unchanged' as const;
   tx.update(ref,{status,crmRevision:randomUUID(),crmUpdatedAt:FieldValue.serverTimestamp()});
   tx.create(event,{leadId:id,from:current.status,to:status,actor,createdAt:FieldValue.serverTimestamp()});
   return 'saved' as const;
 });
}
