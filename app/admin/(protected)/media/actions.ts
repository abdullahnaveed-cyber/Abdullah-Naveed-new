'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {FieldPath,FieldValue} from 'firebase-admin/firestore';
import {mediaId,MEDIA_PAGE_SIZE,validateMedia} from '@/lib/media-policy';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function listMedia(after?: string) {
  await requireAdmin();
  let q = adminDb().collection('adminMedia').orderBy(FieldPath.documentId()).select('name','bytes');
  if(mediaId(after)) q=q.startAfter(after);
  const snap=await q.limit(MEDIA_PAGE_SIZE+1).get();
  const rows=snap.docs.slice(0,MEDIA_PAGE_SIZE).map(d=>({id:d.id,name:String(d.get('name')??''),bytes:Number(d.get('bytes')??0)}));
  return {rows,next:snap.size>MEDIA_PAGE_SIZE?rows[rows.length-1].id:''};
}
export async function getMediaImage(id: string) {
  await requireAdmin();
  if(!mediaId(id)) return null;
  const doc=await adminDb().collection('adminMedia').doc(id).get();
  const value=doc.data();
  return value && validateMedia(value.name,value.image) ? String(value.image) : null;
}
export async function addMedia(form:FormData) {
  await requireAdmin();
  const data=validateMedia(form.get('name'),form.get('image'));
  if(!data) redirect('/admin/media?error=invalid');
  try{await adminDb().collection('adminMedia').add({...data,createdAt:FieldValue.serverTimestamp()});}
  catch{redirect('/admin/media?error=save');}
  revalidatePath('/admin/media');redirect('/admin/media?saved=added');
}
export async function deleteMedia(form:FormData) {
  await requireAdmin();
  const id=form.get('id');
  if(!mediaId(id)) redirect('/admin/media?error=invalid');
  try{await adminDb().collection('adminMedia').doc(id).delete();}catch{redirect('/admin/media?error=save');}
  revalidatePath('/admin/media');redirect('/admin/media?saved=removed');
}
