'use server';
import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { slugify } from '@/lib/slug';
import { MAX_COURSE_ROWS, MAX_COURSE_FILE, validateCourseRow, courseTitleKey, type CourseRow } from '@/lib/course-bulk-import';
export type CourseImportResult = {error?:string;added?:number;skipped?:string[]};
export async function importCourses(raw:unknown,options:unknown):Promise<CourseImportResult>{
 await requireAdmin();
 if(!Array.isArray(raw)||!raw.length||raw.length>MAX_COURSE_ROWS||Buffer.byteLength(JSON.stringify(raw),'utf8')>MAX_COURSE_FILE)return {error:'Invalid import size. Use 1–100 courses, up to 1 MB of mapped data.'};
 if(!options||typeof options!=='object'||Array.isArray(options))return {error:'Confirm public publication first.'};
 const o=options as Record<string,unknown>;
 if(o.confirmPublic!==true||typeof o.defaultAdmissionOpen!=='boolean')return {error:'Confirm public publication first.'};
 const rows:CourseRow[]=[],titles=new Set<string>(),slugs=new Set<string>();
 for(const value of raw){const row=validateCourseRow(value);if(!row||titles.has(courseTitleKey(row.title))||slugs.has(row.slug))return {error:'Invalid or duplicate course row. No records changed.'};titles.add(courseTitleKey(row.title));slugs.add(row.slug);rows.push(row);}
 let result:CourseImportResult;
 try{
  const db=adminDb(),col=db.collection('courses');
  result=await db.runTransaction(async tx=>{
   const existing=await tx.get(col),archived=await tx.get(db.collection('contentTrash').where('collection','==','courses'));
   const usedTitles=new Set<string>(),usedSlugs=new Set<string>(),usedIds=new Set<string>();let maxOrder=0;
   function reserve(data:Record<string,unknown>,id:string){if(typeof data.title==='string')usedTitles.add(courseTitleKey(data.title));usedSlugs.add((typeof data.slug==='string'&&data.slug)||slugify(typeof data.title==='string'?data.title:'')||id);usedIds.add(id);}
   for(const doc of existing.docs){const data=doc.data();reserve(data,doc.id);if(typeof data.order==='number'&&Number.isFinite(data.order))maxOrder=Math.max(maxOrder,data.order);}
   for(const doc of archived.docs){const data=doc.data();const id=typeof data.recordId==='string'?data.recordId:doc.id.replace(/^courses--/,'');if(data.snapshot&&typeof data.snapshot==='object')reserve(data.snapshot as Record<string,unknown>,id);else usedIds.add(id);}
   const targets=rows.map(row=>({row,id:createHash('sha256').update(courseTitleKey(row.title)).digest('hex').slice(0,24)}));
   const trash=await tx.getAll(...targets.map(({id})=>db.collection('contentTrash').doc(`courses--${id}`)));
   let added=0;const skipped:string[]=[];
   for(const [i,{row,id}] of targets.entries()){
    if(usedTitles.has(courseTitleKey(row.title))||usedSlugs.has(row.slug)||usedIds.has(id)||trash[i].exists){skipped.push(row.title);continue;}
    tx.create(col.doc(id),{...row,admissionOpen:row.admissionOpen??(o.defaultAdmissionOpen===true),order:maxOrder+(++added),createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});reserve(row,id);
   }
   return {added,skipped};
  });
 }catch(err){console.error('Course bulk import failed',err);return {error:'Import could not be confirmed. No partial transaction is committed. Retry safely; duplicates are skipped.'};}
 revalidatePath('/','layout');return result;
}
