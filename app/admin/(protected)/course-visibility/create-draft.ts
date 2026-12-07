'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {FieldValue} from 'firebase-admin/firestore';
import {courseDraftInput,adminCourseSlug} from '@/lib/course-admin-policy';
import {auditContent} from '@/lib/admin-audit';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
const path='/admin/content/courses/new';
export async function createCourseDraft(form:FormData){
 const actor=await requireAdmin(),data=courseDraftInput(form);
 if(!data)redirect(`${path}?error=${encodeURIComponent('Enter a course name, summary and valid URL handle.')}`);
 const db=adminDb(),col=db.collection('courses'),ref=col.doc();
 try{await db.runTransaction(async tx=>{
  const existing=await tx.get(col.select('slug','title','order'));
  if(existing.docs.some(d=>adminCourseSlug(d.data(),d.id)===data.slug))throw Error('Duplicate course URL');
  const order=existing.docs.reduce((max,d)=>{const n=d.get('order');return typeof n==='number'&&Number.isFinite(n)?Math.max(max,n):max;},0)+1;
  tx.create(ref,{...data,order,createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});auditContent(tx,actor.uid,'content-edited','courses');
 });}catch(e){console.error('Course draft creation failed',e);redirect(`${path}?error=${encodeURIComponent('Could not create a draft. Check URL uniqueness and try again.')}`);}
 revalidatePath('/','layout');redirect(`/admin/content/courses/${ref.id}?saved=${encodeURIComponent('Private draft created. Complete the course details, then publish from Course visibility.')}`);
}
