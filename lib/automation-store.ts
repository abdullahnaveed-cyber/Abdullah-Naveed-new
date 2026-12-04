import {FieldValue} from 'firebase-admin/firestore';
import {randomUUID} from 'node:crypto';
import {adminDb} from './firebase-admin';
import {todayKarachi} from './lead-crm';
import {workflowConfig,workflowResult,workflows,isWorkflow,type Workflow} from './automation-policy';
export async function workflowCount(key:Workflow,day:string){
 if(!isWorkflow(key))throw Error('Invalid workflow');const db=adminDb();
 return key==='pending-appointments'?(await db.collection('appointments').where('status','==','pending').count().get()).data().count:key==='draft-articles'?(await db.collection('posts').where('published','==',false).count().get()).data().count:key==='due-followups'? (await db.collection('leads').where('status','in',['new','contacted','qualified','proposal_sent']).where('followUpDate','>=','0001-01-01').where('followUpDate','<=',day).count().get()).data().count : (key==='testimonial-review'?await db.collection('testimonialSubmissions').where('status','==','pending').count().get():await db.collection('leads').where('status','==','new').count().get()).data().count;
}
export async function runWorkflow(key:Workflow,mode:'manual'|'scheduled',now=new Date()){
 if(!isWorkflow(key))throw Error('Invalid workflow');
 const db=adminDb(),configRef=db.collection('automationSettings').doc(key);
 const config=workflowConfig((await configRef.get()).data());
 if(mode==='scheduled'&&!config.enabled)return 'disabled';
 const day=todayKarachi(now),id=mode==='scheduled'?`${day}-${key}`:randomUUID();
 const ref=db.collection('automationRuns').doc(id);
 if(mode==='scheduled'&&(await ref.get()).exists)return 'already-run';
 const count=await workflowCount(key,day);
 return db.runTransaction(async tx=>{
 const current=workflowConfig((await tx.get(configRef)).data());
 const existing=await tx.get(ref);
 if(existing.exists)return 'already-run';
 if(mode==='scheduled'&&!current.enabled)return 'disabled';
 if(current.threshold!==config.threshold||current.comparison!==config.comparison)return 'configuration-changed';
 const state=workflowResult(count,current.threshold,current.comparison);
 tx.create(ref,{workflow:key,mode,day,count,threshold:current.threshold,comparison:current.comparison,state,createdAt:FieldValue.serverTimestamp()});
 return state;
 });
}
export async function runScheduledWorkflows(now=new Date()){const results:Record<string,string>={};for(const key of workflows){try{results[key]=await runWorkflow(key,'scheduled',now);}catch{results[key]='retry';}}return results;}
