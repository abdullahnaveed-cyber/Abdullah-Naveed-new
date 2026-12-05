import 'server-only';
import {FieldValue} from 'firebase-admin/firestore';
import {adminDb} from './firebase-admin';
import {auditContent} from './admin-audit';
import {validPostId,publishableDraft} from './publishing-policy';
export const publishingEnabled=()=>process.env.CONTENT_PUBLISHING_ENABLED==='true'&&(process.env.APP_ENV!=='staging'&&process.env.VERCEL_ENV!=='preview');
export async function schedulePost(id:string,dueAt:number,actor:string,now=Date.now(),expected?:string){
 if(!validPostId(id)||!actor||!Number.isSafeInteger(dueAt)||dueAt<=now||dueAt>now+366*86400000)throw Error('Invalid schedule');
 const db=adminDb(),post=db.collection('posts').doc(id),job=db.collection('scheduledPublications').doc(id);
 await db.runTransaction(async tx=>{const snap=await tx.get(post);if(!publishableDraft(snap.data())||!snap.updateTime||(expected!==undefined&&expected!==`${snap.updateTime.seconds}:${snap.updateTime.nanoseconds}`))throw Error('Draft unavailable or changed');
 tx.set(job,{dueAt,state:'scheduled',actor,createdAt:now,revisionSeconds:snap.updateTime.seconds,revisionNanos:snap.updateTime.nanoseconds});auditContent(tx,actor,'content-scheduled','posts');});
}
export async function cancelPostSchedule(id:string,actor:string){
 if(!validPostId(id)||!actor)throw Error('Invalid schedule');const db=adminDb(),ref=db.collection('scheduledPublications').doc(id);
 await db.runTransaction(async tx=>{const job=(await tx.get(ref)).data();if(job?.state!=='scheduled')return;tx.update(ref,{state:'cancelled',dueAt:FieldValue.delete(),finishedAt:Date.now()});auditContent(tx,actor,'content-schedule-cancelled','posts');});
}
export async function runScheduledPost(id:string,now=Date.now()):Promise<'published'|'changed'|'skipped'>{
 if(!validPostId(id)||!publishingEnabled())return 'skipped';const db=adminDb(),ref=db.collection('scheduledPublications').doc(id),post=db.collection('posts').doc(id);
 return db.runTransaction(async tx=>{
  const job=(await tx.get(ref)).data();if(!job||job.state!=='scheduled'||typeof job.dueAt!=='number'||job.dueAt>now)return 'skipped';
  const snap=await tx.get(post),data=snap.data();
  if(!data||!publishableDraft(data)||!snap.updateTime||snap.updateTime.seconds!==job.revisionSeconds||snap.updateTime.nanoseconds!==job.revisionNanos||typeof job.actor!=='string'||!job.actor){tx.update(ref,{state:'changed',dueAt:FieldValue.delete(),finishedAt:now});return 'changed';}
  if(Buffer.byteLength(JSON.stringify(data),'utf8')>850000){tx.update(ref,{state:'changed',dueAt:FieldValue.delete(),finishedAt:now});return 'changed';}
  tx.create(db.collection('contentHistory').doc(`posts--${id}`).collection('versions').doc(),{snapshot:data,actor:job.actor,reason:'scheduled-publish',createdAt:FieldValue.serverTimestamp()});
  tx.update(post,{published:true,updatedAt:FieldValue.serverTimestamp()});tx.update(ref,{state:'published',dueAt:FieldValue.delete(),finishedAt:now});auditContent(tx,job.actor,'content-scheduled-published','posts');return 'published';
 });
}
export async function runDuePublications(now=Date.now()){
 const result={published:0,changed:0,skipped:0,failed:0};if(!publishingEnabled())return result;
 const jobs=await adminDb().collection('scheduledPublications').where('dueAt','<=',now).orderBy('dueAt','asc').limit(20).get();
 for(const job of jobs.docs){try{result[await runScheduledPost(job.id,now)]++;}catch{result.failed++;}}
 return result;
}
