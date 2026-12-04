'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { NOINDEX, SITE_URL } from '@/data/site';
import { indexNowConfig, indexNowResult, parsePublicEntity, selectIndexNowUrls } from '@/lib/discovery-policy';
import { getRedirectRules } from '@/lib/url-redirect-store';
import sitemap from '@/app/sitemap';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
export async function savePublicEntity(fd:FormData):Promise<{error?:string}|void>{
  await requireAdmin();
  let value;try{value=parsePublicEntity(fd);}catch(e){return {error:e instanceof Error?e.message:'Invalid fields.'};}
  try{await adminDb().collection('settings').doc('publicEntity').set(value,{merge:true});}catch{return {error:'Could not save public entity settings.'};}
  revalidatePath('/');revalidatePath('/blog/[slug]','page');revalidatePath('/about');revalidatePath('/contact');revalidatePath('/admin/seo/discovery');
  redirect('/admin/seo/discovery?saved=1');
}
export async function submitIndexNow(fd:FormData):Promise<{ok:boolean;message:string}>{
  await requireAdmin();
  const config=indexNowConfig(process.env.NEXT_PUBLIC_SITE_URL?SITE_URL:'',process.env.INDEXNOW_KEY,NOINDEX);
  if(!config||!firebaseConfigured)return {ok:false,message:'Configure the production domain, public key file and Firebase first. Preview/noindex submissions are disabled.'};
  let urlList:string[];
  try{const [entries,rules]=await Promise.all([sitemap(),getRedirectRules()]);urlList=selectIndexNowUrls(fd.get('urls'),config.origin,entries.map(e=>e.url),rules.filter(r=>r.enabled).map(r=>r.from));}
  catch(e){return {ok:false,message:e instanceof Error&&/^(Enter |Use a valid|Every URL)/.test(e.message)?e.message:'Could not verify the current public sitemap and redirects.'};}
  // Distributed cooldown prevents repeated submits across server instances; fail closed on storage errors.
  try{const db=adminDb(),ref=db.collection('settings').doc('indexNowSubmission');const now=Date.now();const allowed=await db.runTransaction(async tx=>{const previous=(await tx.get(ref)).data()?.lastAttempt; if(typeof previous==='number'&&now-previous<60_000)return false;tx.set(ref,{lastAttempt:now},{merge:true});return true;});if(!allowed)return {ok:false,message:'Please allow at least 60 seconds between submissions.'};}
  catch{return {ok:false,message:'Submission protection unavailable. No request sent.'};}
  try{const response=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:config.host,key:config.key,keyLocation:config.keyLocation,urlList}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});return indexNowResult(response.status);}
  catch{return {ok:false,message:'No acceptance confirmed. The request timed out or the service was unavailable.'};}
}
