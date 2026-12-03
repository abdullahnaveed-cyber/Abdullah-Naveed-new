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
  const indexChoice=fd.get('indexChoice');
  if(indexChoice!==null&&indexChoice!=='index'&&indexChoice!=='noindex')return {error:'Invalid indexing preference.'};
  const indexing=key!=='cv'&&key!=='faq'&&indexChoice!==null?{noindex:indexChoice==='noindex'}:{};
  try {
    const ref=key==='home'?adminDb().collection('settings').doc('site'):adminDb().collection('siteSeo').doc(key);
    await ref.set({...data,...indexing,updatedAt:FieldValue.serverTimestamp()},{merge:true});
  }catch(e){console.error('SEO save failed',e);return {error:'Could not save the search engine listing. Try again.'};}
  revalidatePath('/','layout');
  revalidatePath('/sitemap.xml');
  revalidatePath('/llms.txt');
  redirect(`/admin/seo?page=${encodeURIComponent(key)}&saved=1`);
}
