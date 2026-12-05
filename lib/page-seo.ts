import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { buildMetadata } from '@/lib/seo';
import { readSeoFields, seoPages } from '@/lib/seo-fields';
import { getSettings } from '@/lib/settings';
import { NOINDEX } from '@/data/site';
export async function getPageSeo(key:string, strict=false):Promise<Record<string,unknown>> {
  if(!seoPages.some(p=>p.key===key)||!firebaseConfigured){if(strict)throw new Error("SEO settings unavailable");return {};}
  try {
    const doc=key==='home'?adminDb().collection('settings').doc('site'):adminDb().collection('siteSeo').doc(key);
    return (await doc.get()).data()??{};
  } catch(e){console.error('Page SEO read failed',key,e);if(strict)throw e;return {};}
}
// Indexing is independent of page visibility. Private routes cannot opt in.
export async function pageNoindex(key:string):Promise<boolean> {
  if(key==='cv'||key==='faq')return true;
  if(!firebaseConfigured)return false;
  try{return (await getPageSeo(key,true)).noindex===true;}
  catch{return true;} // Fail closed when configured storage cannot be read.
}
export async function buildPageMetadata(key:string, options:{title?:string;description?:string;path?:string;pageNumber?:number}={}) {
  const page=seoPages.find(p=>p.key===key);
  if(!page)throw new Error('Unknown SEO page');
  // One consistent metadata snapshot for non-home pages, avoiding duplicate Firestore reads.
  const [values,blocked]=key==='home'?await Promise.all([getSettings(),pageNoindex(key)]):await (async ():Promise<[Record<string,unknown>,boolean]>=>{
    const privatePage=key==='cv'||key==='faq';
    if(!firebaseConfigured)return [{},privatePage];
    try{const saved=await getPageSeo(key,true);return [saved,privatePage||saved.noindex===true];}
    catch{return [{},true];}
  })();
  const seo=readSeoFields(values);
  const title=seo.seoTitle||options.title||page.title;
  const meta=buildMetadata({title:options.pageNumber&&options.pageNumber>1?`${title} – Page ${options.pageNumber}`:title,description:seo.seoDescription||options.description||page.description,path:options.path||page.path});
  return blocked?{...meta,robots:{index:false,follow:key!=='cv'&&key!=='faq'&&!NOINDEX}}:meta;
}
