'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {FieldPath,FieldValue} from 'firebase-admin/firestore';
import {mediaId,MEDIA_PAGE_SIZE,validateMedia} from '@/lib/media-policy';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {mediaName,mediaAlt,mediaSearchPrefix} from '@/lib/media-admin-policy';
import {assetId,readLibraryImage,createLibraryAsset,consolidateLibraryImage} from '@/lib/media-assets';
const path='/admin/media';
// Keep the original image picker's public server-action signature and response fields.
export async function listMedia(after?: string) {
  await requireAdmin();
  let q = adminDb().collection('adminMedia').orderBy(FieldPath.documentId()).select('name','bytes');
  if(mediaId(after)) q=q.startAfter(after);
  const snap=await q.limit(MEDIA_PAGE_SIZE+1).get();
  const rows=snap.docs.slice(0,MEDIA_PAGE_SIZE).map(d=>({id:d.id,name:String(d.get('name')??''),bytes:Number(d.get('bytes')??0)}));
  return {rows,next:snap.size>MEDIA_PAGE_SIZE?rows[rows.length-1].id:''};
}
// Name prefix uses the existing name field, so legacy records require no migration.
// It is explicitly case-sensitive and ordered by name and document ID.
export async function listMediaPage(after?:string,search?:string){
 await requireAdmin();
 const col=adminDb().collection('adminMedia'),prefix=mediaSearchPrefix(search);
 let q=col.select('name','bytes','alt','mime','assetHash').orderBy('name').orderBy(FieldPath.documentId());
 if(prefix)q=q.where('name','>=',prefix).where('name','<=',prefix+'\uf8ff');
 if(mediaId(after)){
  const cursor=await col.doc(after).get(),name=cursor.get('name');
  if(cursor.exists&&typeof name==='string'&&(!prefix||name.startsWith(prefix)))q=q.startAfter(name,cursor.id);
 }
 const snap=await q.limit(MEDIA_PAGE_SIZE+1).get();
 const rows=snap.docs.slice(0,MEDIA_PAGE_SIZE).map(d=>({id:d.id,name:String(d.get('name')??''),bytes:Number(d.get('bytes')??0),shared:assetId(d.get('assetHash')),alt:typeof d.get('alt')==='string'?d.get('alt') as string:'',mime:typeof d.get('mime')==='string'?d.get('mime') as string:''}));
 return {rows,next:snap.size>MEDIA_PAGE_SIZE?rows[rows.length-1].id:'',prefix};
}
export async function getMediaImage(id: string) {
  await requireAdmin();
  if(!mediaId(id)) return null;
  return (await readLibraryImage(adminDb(),id))?.image??null;
}
export async function addMedia(form:FormData) {
  await requireAdmin();
  const data=validateMedia(mediaName(form.get('name')),form.get('image')),alt=mediaAlt(form.get('alt')??'');
  if(!data||alt===null) redirect(`${path}?error=invalid`);
  try{await createLibraryAsset(adminDb(),data,alt);}
  catch{redirect(`${path}?error=save`);}
  revalidatePath(path);redirect(`${path}?saved=added`);
}
export async function renameMedia(form:FormData){
 const actor=await requireAdmin(),id=form.get('id'),name=mediaName(form.get('name')),alt=mediaAlt(form.get('alt'));
 if(!mediaId(id)||name===null||alt===null)redirect(`${path}?error=invalid`);
 try{await adminDb().collection('adminMedia').doc(id).update({name,alt,updatedBy:actor.uid,updatedAt:FieldValue.serverTimestamp()});}
 catch{redirect(`${path}?error=save`);}
 revalidatePath(path);redirect(`${path}?saved=renamed`);
}
export async function deleteMedia(form:FormData) {
  await requireAdmin();
  const id=form.get('id');
  if(!mediaId(id)) redirect(`${path}?error=invalid`);
  try{await adminDb().collection('adminMedia').doc(id).delete();}catch{redirect(`${path}?error=save`);}
  revalidatePath(path);redirect(`${path}?saved=removed`);
}

export async function consolidateMedia(form:FormData){
 await requireAdmin();const id=form.get('id');if(!mediaId(id))redirect(`${path}?error=invalid`);
 try{await consolidateLibraryImage(adminDb(),id);}catch{redirect(`${path}?error=save`);}
 revalidatePath(path);redirect(`${path}?saved=consolidated`);
}
