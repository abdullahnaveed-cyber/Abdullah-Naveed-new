import { adminDb,firebaseConfigured } from '@/lib/firebase-admin';
import { SITE_URL,NOINDEX } from '@/data/site';
import { indexNowConfig,indexNowResult,selectIndexNowUrls } from '@/lib/discovery-policy';
import { getRedirectRules } from '@/lib/url-redirect-store';
import { getPageSeo } from '@/lib/page-seo';
import sitemap from '@/app/sitemap';
import { pendingGeoRecords,markGeoNotification,type PendingGeo } from './geo-store';
export async function runGeoIndexNow(){
  const config=indexNowConfig(process.env.NEXT_PUBLIC_SITE_URL?SITE_URL:'',process.env.INDEXNOW_KEY,NOINDEX);
  if(process.env.INDEXNOW_AUTO_ENABLED!=='true'||!firebaseConfigured||!config||process.env.NODE_ENV!=='production'||process.env.APP_ENV==='staging'||(!!process.env.VERCEL_ENV&&process.env.VERCEL_ENV!=='production'))return {state:'disabled',sent:0};
  const pending=await pendingGeoRecords();if(!pending.length)return {state:'empty',sent:0};
  const db=adminDb();const [entries,rules]=await Promise.all([sitemap(),getRedirectRules()]);
  const sources=rules.filter(r=>r.enabled).map(r=>r.from),urls=entries.map(e=>e.url);
  const selected:PendingGeo[]=[];const urlList:string[]=[];
  for(const item of pending){
    // Direct strict reads supplement sitemap readers that may return fallbacks on storage failure.
    const [seo,page]=await Promise.all([getPageSeo(item.key,true),item.key==='home'?Promise.resolve(undefined):db.collection('pages').doc(item.key).get()]);
    if(seo.noindex===true||page?.data()?.visible===false){await markGeoNotification(item,'Blocked: hidden or noindex',false);continue;}
    let canonical:string[];try{canonical=selectIndexNowUrls(item.path,config.origin,urls,sources);}catch{await markGeoNotification(item,'Blocked: not a current indexable canonical URL',false);continue;}
    selected.push(item);urlList.push(...canonical);
  }
  if(!selected.length)return {state:'blocked',sent:0};
  // Shares the existing manual IndexNow cooldown; transaction prevents overlapping scheduled sends.
  const ref=db.collection('settings').doc('indexNowSubmission'),now=Date.now();
  const allowed=await db.runTransaction(async tx=>{const old=(await tx.get(ref)).data()?.lastAttempt;if(typeof old==='number'&&now-old<60_000)return false;tx.set(ref,{lastAttempt:now},{merge:true});return true;});
  if(!allowed)return {state:'cooldown',sent:0};
  let status:number;
  try{const response=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:config.host,key:config.key,keyLocation:config.keyLocation,urlList}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});status=response.status;}
  catch{await Promise.all(selected.map(i=>markGeoNotification(i,'Retry pending: network failure',false)));return {state:'retry',sent:0};}
  const result=indexNowResult(status);
  await Promise.all(selected.map(i=>markGeoNotification(i,result.message,result.ok)));
  return {state:result.ok?'accepted':'retry',sent:result.ok?urlList.length:0,providerStatus:status};
}
