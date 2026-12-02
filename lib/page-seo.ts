import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { buildMetadata } from '@/lib/seo';
import { readSeoFields, seoPages } from '@/lib/seo-fields';
import { getSettings } from '@/lib/settings';
export async function getPageSeo(key:string, strict=false):Promise<Record<string,unknown>> {
  if(!seoPages.some(p=>p.key===key)||!firebaseConfigured){if(strict)throw new Error("SEO settings unavailable");return {};}
  try {
    const doc=key==='home'?adminDb().collection('settings').doc('site'):adminDb().collection('siteSeo').doc(key);
    return (await doc.get()).data()??{};
  } catch(e){console.error('Page SEO read failed',key,e);if(strict)throw e;return {};}
}
export async function buildPageMetadata(key:string, options:{title?:string;description?:string;path?:string;pageNumber?:number}={}) {
  const page=seoPages.find(p=>p.key===key);
  if(!page)throw new Error('Unknown SEO page');
  const seo=readSeoFields(key==='home'?await getSettings():await getPageSeo(key));
  const title=seo.seoTitle||options.title||page.title;
  const meta=buildMetadata({title:options.pageNumber&&options.pageNumber>1?`${title} – Page ${options.pageNumber}`:title,description:seo.seoDescription||options.description||page.description,path:options.path||page.path});
  return key==='cv'?{...meta,robots:{index:false,follow:false}}:meta;
}
