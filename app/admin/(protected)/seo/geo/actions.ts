'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { GEO_PAGES,isGeoKey,parseGeoContent } from '@/lib/geo-policy';
import { saveGeoRecord } from '@/lib/geo-store';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
export async function saveGeo(fd:FormData):Promise<{error?:string}|void>{
  await requireAdmin();const key=fd.get('pageKey');if(!isGeoKey(key))return {error:'Unknown public page.'};
  let content;try{content=parseGeoContent(fd);}catch(e){return {error:e instanceof Error?e.message:'Invalid content.'};}
  try{await saveGeoRecord(key,content);}catch{return {error:'Could not save GEO content. Check Firebase and retry.'};}
  revalidatePath(GEO_PAGES.find(p=>p[0]===key)![2]);revalidatePath('/admin/seo/geo');
  redirect(`/admin/seo/geo?page=${key}&saved=1`);
}
