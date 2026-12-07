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
import { slugify } from '@/lib/slug';
import { MAX_COURSE_ROWS, MAX_COURSE_FILE, validateCourseRow, courseTitleKey, type CourseRow } from '@/lib/course-bulk-import';
import { isImportMode, planImport, contentPatch, COURSE_CONTENT_FIELDS } from '@/lib/bulk-import-policy';
export type CourseImportResult = {error?:string;added?:number;updated?:number;skipped?:string[];conflicts?:string[]};
export async function importCourses(raw:unknown,options:unknown):Promise<CourseImportResult>{
 const actor=await requireAdmin();
 if(!Array.isArray(raw)||!raw.length||raw.length>MAX_COURSE_ROWS||Buffer.byteLength(JSON.stringify(raw),'utf8')>MAX_COURSE_FILE)return {error:'Invalid import size. Use 1–100 courses, up to 1 MB of mapped data.'};
 if(!options||typeof options!=='object'||Array.isArray(options))return {error:'Confirm public publication first.'};
 const o=options as Record<string,unknown>;
 if(o.confirmPublic!==true||(o.createDrafts!==undefined&&typeof o.createDrafts!=='boolean')||typeof o.defaultAdmissionOpen!=='boolean')return {error:'Confirm public publication first.'};
 const mode = o.mode === undefined ? 'skip' : o.mode;
 if(!isImportMode(mode)) return {error:'Invalid duplicate handling mode.'};
 if(mode==='replace' && o.confirmReplace!==true) return {error:'Confirm replacement of blank supported fields first.'};
 const rows:CourseRow[]=[],titles=new Set<string>(),slugs=new Set<string>();
 for(const value of raw){const row=validateCourseRow(value);if(!row||titles.has(courseTitleKey(row.title))||slugs.has(row.slug))return {error:'Invalid or duplicate course row. No records changed.'};titles.add(courseTitleKey(row.title));slugs.add(row.slug);rows.push(row);}
 let result:CourseImportResult;
 try {
  const db=adminDb(),col=db.collection('courses');
  const batchId=db.collection(IMPORT_BATCHES).doc().id;
  result=await db.runTransaction(async tx=>{
   const changes:BatchChange[]=[];
   const live=await tx.get(col),trash=await tx.get(db.collection('contentTrash').where('collection','==','courses'));
   const existing=live.docs.map(doc=>({id:doc.id,data:doc.data()}));
   const archivedIds=new Set<string>(),archived:{id:string;data:Record<string,unknown>}[]=[];
   for(const doc of trash.docs){const data=doc.data();const id=typeof data.recordId==='string'?data.recordId:doc.id.replace(/^courses--/,'');archivedIds.add(id);if(data.snapshot&&typeof data.snapshot==='object')archived.push({id,data:data.snapshot as Record<string,unknown>});}
   const targets=rows.map(row=>({row,id:createHash('sha256').update(courseTitleKey(row.title)).digest('hex').slice(0,24)}));
   const exactTrash=await tx.getAll(...[...new Set(targets.map(t=>t.id))].map(id=>db.collection('contentTrash').doc(`courses--${id}`)));
   for(const doc of exactTrash)if(doc.exists)archivedIds.add(doc.id.replace(/^courses--/,''));
   const slugFor=(data:Record<string,unknown>,id:string)=>(typeof data.slug==='string'&&data.slug)||slugify(typeof data.title==='string'?data.title:'')||id;
   const plan=planImport(targets,existing,archived,archivedIds,slugFor,mode);
   let maxOrder=existing.reduce((max,e)=>typeof e.data.order==='number'&&Number.isFinite(e.data.order)?Math.max(max,e.data.order):max,0);
   const revision=importRevisionWriter(db,tx,'courses',actor.uid);
   let added=0,updated=0;const skipped:string[]=[],conflicts:string[]=[];
   for(const p of plan){
    const {row,id}=p.target;
    if(p.kind==='skip'){skipped.push(`${row.title} — ${p.reason}`);continue;}
    if(p.kind==='conflict'){conflicts.push(`${row.title} — ${p.reason}`);continue;}
    if(p.kind==='create'){tx.create(col.doc(id),{...row,hidden:o.createDrafts===true,admissionOpen:row.admissionOpen??(o.defaultAdmissionOpen===true),importBatchId:batchId,order:++maxOrder,createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});changes.push({id,kind:'created'});added++;continue;}
    if(p.kind==='update'){
     const patch=contentPatch(row,COURSE_CONTENT_FIELDS,mode);
     // Preserve legacy course URLs derived from the old title when no explicit slug was stored.
     if(typeof p.existing.data.slug!=='string'||!p.existing.data.slug) patch.slug=slugFor(p.existing.data,p.existing.id);
     if(Object.entries(patch).every(([k,v])=>p.existing.data[k]===v)){skipped.push(`${row.title} — Already up to date`);continue;}
     const revisionId=revision(p.existing.id,p.existing.data);
     changes.push({id:p.existing.id,kind:'updated',revisionId});
     tx.update(col.doc(p.existing.id),{...patch,importBatchId:batchId,updatedAt:FieldValue.serverTimestamp()});updated++;
    }
   }
   if(added||updated){commitImportBatch(db,tx,batchId,'courses',actor.uid,changes,mode);auditContent(tx,actor.uid,'content-edited','courses');}
   return {added,updated,skipped,conflicts};
  });
 }catch(err){if(err instanceof ImportRevisionLimit)return {error:err.message};console.error('Course bulk import failed',err);return {error:'Import could not be confirmed. No partial transaction is committed. Retry the same file safely.'};}
 revalidatePath('/','layout');return result;
}
