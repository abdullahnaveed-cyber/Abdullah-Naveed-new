import { FieldValue, type Firestore, type Transaction } from 'firebase-admin/firestore';
import { auditContent } from './admin-audit';
import { importCollection, readBatchChanges, restoredDraft, unchangedSinceImport, validBatchId, type BatchChange, type ImportCollection } from './import-batch-policy';
export const IMPORT_BATCHES='contentImportBatches';
export class ImportRollbackError extends Error {}
export function commitImportBatch(db:Firestore,tx:Transaction,id:string,collection:ImportCollection,actor:string,changes:BatchChange[],mode:string){
 if(!changes.length)return;
 if(!validBatchId(id)||!readBatchChanges(changes))throw Error('Invalid import batch');
 tx.create(db.collection(IMPORT_BATCHES).doc(id),{collection,actor,changes,mode,status:'complete',added:changes.filter(c=>c.kind==='created').length,updated:changes.filter(c=>c.kind==='updated').length,createdAt:FieldValue.serverTimestamp()});
}
export async function rollbackImportBatch(db:Firestore,id:string,actor:string){
 if(!validBatchId(id)||!actor)throw new ImportRollbackError('Invalid import batch.');
 const batchRef=db.collection(IMPORT_BATCHES).doc(id);
 return db.runTransaction(async tx=>{
  const batch=await tx.get(batchRef),data=batch.data();
  if(!data||data.status!=='complete'||!importCollection(data.collection))throw new ImportRollbackError('Batch unavailable or already rolled back.');
  const collection=data.collection,changes=readBatchChanges(data.changes);
  if(!changes)throw new ImportRollbackError('Invalid batch history.');
  const col=db.collection(collection),records=await tx.getAll(...changes.map(c=>col.doc(c.id)));
  const historyRefs=changes.map(c=>c.kind==='updated'?db.collection('contentHistory').doc(`${collection}--${c.id}`).collection('versions').doc(c.revisionId!):db.collection('contentTrash').doc(`${collection}--${c.id}`));
  const backups=await tx.getAll(...historyRefs);
  let total=0;
  const operations=changes.map((c,i)=>{
   const current=records[i].data(),saved=backups[i].data();
   if(!current||!unchangedSinceImport(current,id,records[i].updateTime,batch.updateTime,data.createdAt))throw new ImportRollbackError('A record has changed or been removed since this import. Nothing was rolled back. Use individual revisions instead.');
   const previous=c.kind==='updated'&&saved?.reason==='bulk-import'&&saved.snapshot&&typeof saved.snapshot==='object'&&!Array.isArray(saved.snapshot)?saved.snapshot as Record<string,unknown>:null;
   if(c.kind==='updated'&&!previous)throw new ImportRollbackError('A required revision is unavailable. Nothing was rolled back.');
   if(c.kind==='created'&&backups[i].exists)throw new ImportRollbackError('A recovery record already exists. Nothing was rolled back.');
   const currentBytes=Buffer.byteLength(JSON.stringify(current),'utf8'),previousBytes=previous?Buffer.byteLength(JSON.stringify(previous),'utf8'):0;
   total+=currentBytes+previousBytes;
   if(currentBytes>800_000||previousBytes>800_000||total>5_000_000)throw new ImportRollbackError('Batch is too large for a safe rollback. Use individual record revisions.');
   return {c,current,previous};
  });
  // All checks and reads finish before writes. A single failing record aborts the batch.
  for(const {c,current,previous} of operations){
   const ref=col.doc(c.id);
   if(c.kind==='created'){
    tx.create(db.collection('contentTrash').doc(`${collection}--${c.id}`),{collection,recordId:c.id,snapshot:current,actor,createdAt:FieldValue.serverTimestamp()});
    tx.delete(ref);
   }else if(previous){
    const version=db.collection('contentHistory').doc(`${collection}--${c.id}`).collection('versions').doc();
    tx.create(version,{snapshot:current,actor,reason:'bulk-import',createdAt:FieldValue.serverTimestamp()});
    tx.set(ref,{...restoredDraft(collection,previous,current),updatedAt:FieldValue.serverTimestamp()});
   }
  }
  tx.update(batchRef,{status:'rolled-back',rolledBackBy:actor,rolledBackAt:FieldValue.serverTimestamp()});
  auditContent(tx,actor,'revision-restored',collection);
  return {archived:changes.filter(c=>c.kind==='created').length,restored:changes.filter(c=>c.kind==='updated').length};
 });
}
