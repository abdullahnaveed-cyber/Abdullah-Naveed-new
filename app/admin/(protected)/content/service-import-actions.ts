'use server';

import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { auditContent } from '@/lib/admin-audit';
import { IMPORT_BATCHES, commitImportBatch } from '@/lib/import-batches';
import type { BatchChange } from '@/lib/import-batch-policy';
import { importRevisionWriter, ImportRevisionLimit } from '@/lib/import-revisions';
import { MAX_SERVICE_ROWS, MAX_SERVICE_FILE, validateServiceRow, serviceTitleKey, serviceSlug, type ServiceRow } from '@/lib/service-bulk-import';

import { isImportMode, planImport, contentPatch, SERVICE_CONTENT_FIELDS } from '@/lib/bulk-import-policy';
export type ServiceImportResult = { error?: string; added?: number; updated?: number; skipped?: string[]; conflicts?: string[] };
export async function importServices(raw: unknown, options: unknown): Promise<ServiceImportResult> {
  const actor=await requireAdmin();
  if (!Array.isArray(raw) || !raw.length || raw.length > MAX_SERVICE_ROWS || Buffer.byteLength(JSON.stringify(raw), 'utf8') > MAX_SERVICE_FILE) return { error: 'Invalid import size. Use 1–100 services.' };
  if (!options || typeof options !== 'object' || Array.isArray(options)) return { error: 'Invalid publication settings.' };
  const o = options as Record<string, unknown>;
  if (['publishDetail', 'showWorkWithMe', 'showConsulting', 'allowIndexing'].some(k => typeof o[k] !== 'boolean')) return { error: 'Invalid publication settings.' };
  const mode = o.mode === undefined ? 'skip' : o.mode;
 if(!isImportMode(mode)) return {error:'Invalid duplicate handling mode.'};
 if(mode==='replace' && o.confirmReplace!==true) return {error:'Confirm replacement of blank supported fields first.'};
 const rows: ServiceRow[] = [], titles = new Set<string>(), slugs = new Set<string>();
  for (const value of raw) {
    const row = validateServiceRow(value);
    if (!row || titles.has(serviceTitleKey(row.title)) || slugs.has(row.slug)) return { error: 'Invalid or duplicate service row. No changes made.' };
    titles.add(serviceTitleKey(row.title)); slugs.add(row.slug); rows.push(row);
  }
  let result:ServiceImportResult;
 try {
  const db=adminDb(),col=db.collection('services');
  const batchId=db.collection(IMPORT_BATCHES).doc().id;
  result=await db.runTransaction(async tx=>{
   const changes:BatchChange[]=[];
   const live=await tx.get(col),trash=await tx.get(db.collection('contentTrash').where('collection','==','services'));
   const existing=live.docs.map(doc=>({id:doc.id,data:doc.data()}));
   const archivedIds=new Set<string>(),archived:{id:string;data:Record<string,unknown>}[]=[];
   for(const doc of trash.docs){const data=doc.data();const id=typeof data.recordId==='string'?data.recordId:doc.id.replace(/^services--/,'');archivedIds.add(id);if(data.snapshot&&typeof data.snapshot==='object')archived.push({id,data:data.snapshot as Record<string,unknown>});}
   const targets=rows.map(row=>({row,id:createHash('sha256').update(serviceTitleKey(row.title)).digest('hex').slice(0,24)}));
   const exactTrash=await tx.getAll(...[...new Set(targets.map(t=>t.id))].map(id=>db.collection('contentTrash').doc(`services--${id}`)));
   for(const doc of exactTrash)if(doc.exists)archivedIds.add(doc.id.replace(/^services--/,''));
   const slugFor=(data:Record<string,unknown>,id:string)=>(typeof data.slug==='string'&&data.slug)||serviceSlug(typeof data.title==='string'?data.title:'')||id;
   const plan=planImport(targets,existing,archived,archivedIds,slugFor,mode);
   let maxOrder=existing.reduce((max,e)=>typeof e.data.order==='number'&&Number.isFinite(e.data.order)?Math.max(max,e.data.order):max,0);
   const revision=importRevisionWriter(db,tx,'services',actor.uid);
   let added=0,updated=0;const skipped:string[]=[],conflicts:string[]=[];
   for(const p of plan){
    const {row,id}=p.target;
    if(p.kind==='skip'){skipped.push(`${row.title} — ${p.reason}`);continue;}
    if(p.kind==='conflict'){conflicts.push(`${row.title} — ${p.reason}`);continue;}
    if(p.kind==='create'){tx.create(col.doc(id),{...row,publishDetail:o.publishDetail===true,showWorkWithMe:o.showWorkWithMe===true,showConsulting:o.showConsulting===true,noindex:!(o.publishDetail===true&&o.allowIndexing===true),importBatchId:batchId,order:++maxOrder,createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});changes.push({id,kind:'created'});added++;continue;}
    if(p.kind==='update'){
     const patch=contentPatch(row,SERVICE_CONTENT_FIELDS,mode);
     if(Object.entries(patch).every(([k,v])=>p.existing.data[k]===v)){skipped.push(`${row.title} — Already up to date`);continue;}
     const revisionId=revision(p.existing.id,p.existing.data);
     changes.push({id:p.existing.id,kind:'updated',revisionId});
     tx.update(col.doc(p.existing.id),{...patch,importBatchId:batchId,updatedAt:FieldValue.serverTimestamp()});updated++;
    }
   }
   if(added||updated){commitImportBatch(db,tx,batchId,'services',actor.uid,changes,mode);auditContent(tx,actor.uid,'content-edited','services');}
   return {added,updated,skipped,conflicts};
  });
 }catch(err){if(err instanceof ImportRevisionLimit)return {error:err.message};console.error('Service bulk import failed',err);return {error:'Import could not be confirmed. No partial transaction is committed. Retry the same file safely.'};}
 revalidatePath('/','layout');return result;
}
