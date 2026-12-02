"use server";
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { seoPages, validateSeoInput } from '@/lib/seo-fields';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { FieldValue } from 'firebase-admin/firestore';
export async function savePageSeo(fd:FormData):Promise<{error?:string}|void> {
  await requireAdmin();
  const key=String(fd.get('page')??'');
  if(!seoPages.some(p=>p.key===key))return {error:'Unknown page.'};
  const {data,error}=validateSeoInput(fd,true);if(error)return {error};
  try {
    const ref=key==='home'?adminDb().collection('settings').doc('site'):adminDb().collection('siteSeo').doc(key);
    await ref.set({...data,updatedAt:FieldValue.serverTimestamp()},{merge:true});
  }catch(e){console.error('SEO save failed',e);return {error:'Could not save the search engine listing. Try again.'};}
  revalidatePath('/','layout');
  redirect(`/admin/seo?page=${encodeURIComponent(key)}&saved=1`);
}
