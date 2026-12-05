import { cache } from 'react';
import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { validatePage, validSlug, type PageContent } from './dynamic-page-policy';
const col=()=>adminDb().collection('dynamicPages');
export const getDynamicPage=cache(async (slug:string):Promise<PageContent|null>=>{
 if(!firebaseConfigured||!validSlug(slug))return null;
 const snap=await col().doc(slug).get();const p=snap.data()?.published;
 if(!p)return null;try{const out=validatePage(p);return {...out,updatedAt:typeof p.updatedAt==='number'?p.updatedAt:0};}catch{return null;}
});
export async function listDynamicPages(){
 if(!firebaseConfigured)return [];
 const snap=await col().limit(500).get();
 return snap.docs.map(d=>({slug:d.id,title:String(d.data().draft?.title??d.data().published?.title??d.id),published:!!d.data().published}));
}
export async function publicDynamicPages(){
 if(!firebaseConfigured)return [];
 // Read only listing metadata; never download page bodies for every footer render.
 const snap=await col().where('live','==',true).select('published.slug','published.title','published.noindex','published.footer').limit(500).get();
 return snap.docs.flatMap(d=>{const p=d.data().published;if(!p||!validSlug(p.slug)||p.slug!==d.id||typeof p.title!=='string')return [];return [{slug:p.slug,title:p.title,noindex:p.noindex!==false,footer:p.footer===true}];});
}
export async function getDraft(slug:string){if(!validSlug(slug))return null;const d=await col().doc(slug).get();const p=d.data()?.draft;return p?validatePage(p):null;}
export async function getHistory(slug:string){if(!validSlug(slug))return [];const s=await col().doc(slug).collection('revisions').orderBy('at','desc').limit(20).get();return s.docs.map(d=>({id:d.id,at:Number(d.data().at),action:String(d.data().action)}));}
export async function saveDynamicPage(input:unknown, mode:'draft'|'publish', existingSlug:string|null){
 const page=validatePage(input);if(existingSlug!==null&&existingSlug!==page.slug)throw Error('Existing URL handles cannot be renamed; use the existing URL redirects tool after creating a new page.');
 if(mode==='publish'&&!page.blocks.some(b=>b.kind==='table'?b.rows.some(r=>r.some(c=>c.trim())):b.runs.some(r=>r.text.trim())))throw Error('Add content before publishing.');
 const db=adminDb(), ref=col().doc(page.slug);
 await db.runTransaction(async tx=>{const old=await tx.get(ref);if(existingSlug===null&&old.exists)throw Error('This URL handle already exists. Open it to edit.');if(existingSlug!==null&&!old.exists)throw Error('Page not found.');
 const previous=old.data();tx.set(ref,{draft:page,...(mode==='publish'?{published:page,live:true}:{}),updatedAt:Date.now()},{merge:true});
 if(previous?.draft)tx.create(ref.collection('revisions').doc(),{content:previous.draft,at:Date.now(),action:mode});
 });return page.slug;
}
export async function unpublishDynamicPage(slug:string){if(!validSlug(slug))throw Error('Invalid URL handle');const db=adminDb(),ref=col().doc(slug);await db.runTransaction(async tx=>{const d=await tx.get(ref);if(!d.exists)throw Error('Page not found');tx.update(ref,{published:null,live:false});});}
export async function restoreDynamicRevision(slug:string,id:string){if(!validSlug(slug)||!/^[A-Za-z0-9]{20}$/.test(id))throw Error('Invalid revision');const db=adminDb(),ref=col().doc(slug);await db.runTransaction(async tx=>{const old=await tx.get(ref);const rev=await tx.get(ref.collection('revisions').doc(id));if(!old.exists||!rev.exists)throw Error('Revision not found');const p=validatePage(rev.data()?.content);if(p.slug!==slug)throw Error('Revision mismatch');if(old.data()?.draft)tx.create(ref.collection('revisions').doc(),{content:old.data()?.draft,at:Date.now(),action:'restore'});tx.update(ref,{draft:p});});}
