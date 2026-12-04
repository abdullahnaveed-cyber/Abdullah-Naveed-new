import {FieldValue} from 'firebase-admin/firestore';
import {randomUUID} from 'node:crypto';
import {adminDb} from './firebase-admin';
import {todayKarachi} from './lead-crm';
import {workflowCount} from './automation-store';
import {evaluateCustom,readCustomWorkflow,validCustomId,MAX_CUSTOM_WORKFLOWS,type CustomWorkflow} from './custom-automation-policy';
export async function saveCustomWorkflow(id:string|null,revision:string,config:CustomWorkflow,actor:string){
  if(!readCustomWorkflow(config)||!actor||(id!==null&&!validCustomId(id)))throw Error('Invalid workflow');
  const db=adminDb(),col=db.collection('customAutomationSettings'),ref=id?col.doc(id):col.doc();
  await db.runTransaction(async tx=>{
    if(id){const current=await tx.get(ref);if(!current.exists||current.get('revision')!==revision)throw Error('Configuration changed');}
    else{const current=await tx.get(col.limit(MAX_CUSTOM_WORKFLOWS));if(current.size>=MAX_CUSTOM_WORKFLOWS)throw Error('Workflow limit');}
    tx.set(ref,{...config,revision:randomUUID(),updatedBy:actor,updatedAt:FieldValue.serverTimestamp()});
  });
}
export async function removeCustomWorkflow(id:string,revision:string){
  if(!validCustomId(id))throw Error('Invalid workflow');const db=adminDb(),ref=db.collection('customAutomationSettings').doc(id);
  await db.runTransaction(async tx=>{const current=await tx.get(ref);if(!current.exists||current.get('revision')!==revision)throw Error('Configuration changed');tx.delete(ref);});
}
export async function runCustomWorkflow(id:string,mode:'manual'|'scheduled',now=new Date()){
  if(!validCustomId(id))throw Error('Invalid workflow');const db=adminDb(),ref=db.collection('customAutomationSettings').doc(id),snapshot=await ref.get();
  const config=readCustomWorkflow(snapshot.data()),revision=snapshot.get('revision');if(!config||typeof revision!=='string')throw Error('Invalid saved configuration');
  if(mode==='scheduled'&&!config.enabled)return 'disabled';
  const day=todayKarachi(now),run=db.collection('customAutomationRuns').doc(mode==='scheduled'?`${day}--${id}`:randomUUID());
  if(mode==='scheduled'&&(await run.get()).exists)return 'already-run';
  const sources=[...new Set(config.conditions.map(c=>c.source))];
  const values=await Promise.all(sources.map(source=>workflowCount(source,day)));
  const counts=config.conditions.map(c=>values[sources.indexOf(c.source)]);
  const result=evaluateCustom(config,counts);
  return db.runTransaction(async tx=>{
    const current=await tx.get(ref),existing=await tx.get(run);
    if(existing.exists)return 'already-run';
    if(!current.exists||current.get('revision')!==revision)return 'configuration-changed';
    if(mode==='scheduled'&&current.get('enabled')!==true)return 'disabled';
    tx.create(run,{workflowId:id,workflowName:config.name,revision,mode,day,match:config.match,...result,createdAt:FieldValue.serverTimestamp()});return result.state;
  });
}
export async function runScheduledCustomWorkflows(now=new Date()){
  const db=adminDb(),snap=await db.collection('customAutomationSettings').where('enabled','==',true).limit(MAX_CUSTOM_WORKFLOWS).get();
  const rows=await Promise.all(snap.docs.map(async doc=>{try{return await runCustomWorkflow(doc.id,'scheduled',now);}catch{return 'retry';}}));return rows;
}
