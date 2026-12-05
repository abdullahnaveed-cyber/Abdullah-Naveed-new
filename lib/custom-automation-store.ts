import {outboundConfig} from './outbound-policy';
import {queueOutbound} from './outbound-store';
import {FieldValue} from 'firebase-admin/firestore';
import {createHash,randomUUID} from 'node:crypto';
import {adminDb} from './firebase-admin';
import {todayKarachi} from './lead-crm';
import {workflowCount} from './automation-store';
import {evaluateCustom,scheduledOn,readCustomWorkflow,validCustomId,validWebhookEvent,MAX_CUSTOM_WORKFLOWS,type CustomWorkflow} from './custom-automation-policy';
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
export async function runCustomWorkflow(id:string,mode:'manual'|'scheduled'|'webhook',now=new Date(),eventId?:string){
  if(!validCustomId(id)||(mode==='webhook'&&!validWebhookEvent(eventId)))throw Error('Invalid workflow');const db=adminDb(),ref=db.collection('customAutomationSettings').doc(id),snapshot=await ref.get();
  if(mode==='webhook'&&!snapshot.exists)return 'disabled';
  const config=readCustomWorkflow(snapshot.data()),revision=snapshot.get('revision');if(!config||typeof revision!=='string')throw Error('Invalid saved configuration');
  if(mode==='scheduled'&&!config.enabled||mode==='webhook'&&!config.webhookEnabled)return 'disabled';
  const day=todayKarachi(now);if(mode==='scheduled'&&!scheduledOn(config,day))return 'disabled';const run=db.collection('customAutomationRuns').doc(mode==='scheduled'?`${day}--${id}`:mode==='webhook'?`webhook-${createHash('sha256').update(JSON.stringify([id,eventId])).digest('hex')}`:randomUUID());
  if(mode!=='manual'&&(await run.get()).exists)return 'already-run';
  const sources=[...new Set(config.conditions.map(c=>c.source))];
  const values=await Promise.all(sources.map(source=>workflowCount(source,day)));
  const counts=config.conditions.map(c=>values[sources.indexOf(c.source)]);
  const result=evaluateCustom(config,counts);
  const endpoint=config.afterReview?outboundConfig():null;
  const reviewEndpointHash=endpoint?createHash('sha256').update(endpoint).digest('hex'):'';
  return db.runTransaction(async tx=>{
    const current=await tx.get(ref),existing=await tx.get(run);
    if(existing.exists)return 'already-run';
    if(!current.exists||current.get('revision')!==revision)return 'configuration-changed';
    if(mode==='scheduled'&&current.get('enabled')!==true||mode==='webhook'&&current.get('webhookEnabled')!==true)return 'disabled';
    tx.create(run,{workflowId:id,workflowName:config.name,revision,mode,day,match:config.match,...result,createdAt:FieldValue.serverTimestamp()});if(config.taskEnabled&&result.state==='attention'&&mode!=='webhook')tx.create(db.collection('automationTasks').doc(run.id),{workflowId:id,workflowName:config.name,day,state:'open',...(config.afterReview?{afterReview:true,revision,mode,reviewEndpointHash}:{}),sources:[...new Set(result.steps.filter(s=>s.matched).map(s=>s.source))],createdAt:FieldValue.serverTimestamp()});if(config.outboundEnabled&&!config.afterReview&&result.state==='attention'&&mode!=='webhook')queueOutbound(tx,run.id,id,revision,now.getTime());return result.state;
  });
}
export async function runScheduledCustomWorkflows(now=new Date()){
  const db=adminDb(),snap=await db.collection('customAutomationSettings').where('enabled','==',true).limit(MAX_CUSTOM_WORKFLOWS).get();
  const rows=await Promise.all(snap.docs.map(async doc=>{try{return await runCustomWorkflow(doc.id,'scheduled',now);}catch{return 'retry';}}));return rows;
}

export async function resolveAutomationTask(id:string,actor:string){
 if(typeof id!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(id)||!actor||actor.length>128)return false;
 const db=adminDb(),ref=db.collection('automationTasks').doc(id);
 return db.runTransaction(async tx=>{const task=await tx.get(ref);if(!task.exists||task.get('state')!=='open')return false;let outcome='not-requested';if(task.get('afterReview')===true){outcome='blocked';const workflowId=task.get('workflowId'),revision=task.get('revision');if(validCustomId(workflowId)&&typeof revision==='string'){const current=await tx.get(db.collection('customAutomationSettings').doc(workflowId)),cfg=readCustomWorkflow(current.data());const existing=await tx.get(db.collection('automationOutbox').doc(id)),endpoint=outboundConfig();if(cfg?.afterReview&&cfg.outboundEnabled&&cfg.taskEnabled&&current.get('revision')===revision&&(task.get('mode')==='manual'||task.get('mode')==='scheduled'&&cfg.enabled)&&!existing.exists&&endpoint&&task.get('reviewEndpointHash')===createHash('sha256').update(endpoint).digest('hex')){queueOutbound(tx,id,workflowId,revision,Date.now());outcome='queued';}}}tx.update(ref,{state:'resolved',resolvedBy:actor,resolvedAt:FieldValue.serverTimestamp(),...(task.get('afterReview')===true?{outboundOutcome:outcome}:{})});return true;});
}

// Read-only preview. No run, task or webhook is queued.
export async function previewCustomWorkflow(id:string,now=new Date()){
 if(!validCustomId(id))return null;
 const snap=await adminDb().collection('customAutomationSettings').doc(id).get(),config=readCustomWorkflow(snap.data());if(!config)return null;
 const day=todayKarachi(now),sources=[...new Set(config.conditions.map(c=>c.source))];
 const counts=await Promise.all(sources.map(source=>workflowCount(source,day)));
 return {name:config.name,day,...evaluateCustom(config,config.conditions.map(c=>counts[sources.indexOf(c.source)]))};
}

// Copies are intentionally disabled and have no external actions until separately approved.
export async function cloneCustomWorkflow(id:string,actor:string){
 if(!validCustomId(id)||!actor)throw Error('Invalid workflow');
 const source=readCustomWorkflow((await adminDb().collection('customAutomationSettings').doc(id).get()).data());if(!source)throw Error('Invalid workflow');
 return saveCustomWorkflow(null,'',{...source,name:('Copy of '+source.name).slice(0,80),enabled:false,webhookEnabled:false,outboundEnabled:false,taskEnabled:false,afterReview:false},actor);
}
