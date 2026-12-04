import { FieldValue } from 'firebase-admin/firestore';
import { auditContent } from './admin-audit';
import { adminDb } from './firebase-admin';
import { recoverable, recoveryId, draftRestoration, type RecoveryCollection } from './content-recovery-policy';
export { recoverable, recoveryId, draftRestoration } from './content-recovery-policy';
function check(key:unknown,id:unknown,actor:string){if(!recoverable(key)||!recoveryId(id)||!actor)throw Error('Invalid recovery request');}
function bounded(data:Record<string,unknown>){if(Buffer.byteLength(JSON.stringify(data),'utf8')>850000)throw Error('Record too large to archive safely');return data;}
export async function saveVersioned(key:RecoveryCollection,id:string,patch:Record<string,unknown>,actor:string){
 check(key,id,actor);const db=adminDb(),ref=db.collection(key).doc(id),version=db.collection('contentHistory').doc(`${key}--${id}`).collection('versions').doc();
 await db.runTransaction(async tx=>{const old=await tx.get(ref);if(!old.exists)throw Error('Missing record');tx.create(version,{snapshot:bounded(old.data()!),actor,reason:'edit',createdAt:FieldValue.serverTimestamp()});tx.update(ref,{...patch,updatedAt:FieldValue.serverTimestamp()});auditContent(tx,actor,'content-edited',key);});
}
export async function archiveContent(key:RecoveryCollection,id:string,actor:string){
 check(key,id,actor);const db=adminDb(),ref=db.collection(key).doc(id),trash=db.collection('contentTrash').doc(`${key}--${id}`);
 await db.runTransaction(async tx=>{const old=await tx.get(ref),existing=await tx.get(trash);if(!old.exists||existing.exists)throw Error('Missing or already archived');if(key==='activities'){const photos=await tx.get(db.collection('activityPhotos').where('activitySlug','==',id).limit(1));if(!photos.empty)throw Error('Remove gallery photos before archiving');}tx.create(trash,{collection:key,recordId:id,snapshot:bounded(old.data()!),actor,createdAt:FieldValue.serverTimestamp()});tx.delete(ref);auditContent(tx,actor,'content-archived',key);});
}
export async function restoreArchived(key:RecoveryCollection,id:string,actor:string){
 check(key,id,actor);const db=adminDb(),ref=db.collection(key).doc(id),trash=db.collection('contentTrash').doc(`${key}--${id}`);
 await db.runTransaction(async tx=>{const archived=await tx.get(trash),current=await tx.get(ref),data=archived.data();if(current.exists||!archived.exists||data?.collection!==key||data.recordId!==id||!data.snapshot||typeof data.snapshot!=='object')throw Error('Record unavailable or URL occupied');tx.create(ref,{...draftRestoration(key,data.snapshot),updatedAt:FieldValue.serverTimestamp()});tx.delete(trash);auditContent(tx,actor,'content-restored',key);});
}
export async function restoreVersion(key:RecoveryCollection,id:string,versionId:string,actor:string){
 check(key,id,actor);if(!/^[A-Za-z0-9]{20}$/.test(versionId))throw Error('Invalid revision');const db=adminDb(),ref=db.collection(key).doc(id),versions=db.collection('contentHistory').doc(`${key}--${id}`).collection('versions'),before=versions.doc();
 await db.runTransaction(async tx=>{const current=await tx.get(ref),version=await tx.get(versions.doc(versionId));const snapshot=version.data()?.snapshot;if(!current.exists||!version.exists||!snapshot||typeof snapshot!=='object')throw Error('Missing record or revision');tx.create(before,{snapshot:bounded(current.data()!),actor,reason:'restore',createdAt:FieldValue.serverTimestamp()});tx.set(ref,{...draftRestoration(key,snapshot),updatedAt:FieldValue.serverTimestamp()});auditContent(tx,actor,'revision-restored',key);});
}
