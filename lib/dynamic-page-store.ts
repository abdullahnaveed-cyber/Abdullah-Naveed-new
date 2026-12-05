import { cache } from 'react';
import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { validatePage, encodePage, decodePage, validSlug, canCreateSlug, legalSlug, pagePath, type PageContent } from './dynamic-page-policy';
const col=()=>adminDb().collection('dynamicPages');
export const getDynamicPage=cache(async (slug:string):Promise<PageContent|null>=>{
 if(!firebaseConfigured||!validSlug(slug))return null;
 const snap=await col().doc(slug).get();const raw=snap.data();const p=raw?.live===true&&!raw?.trashed?raw.published:null;
 if(!p)return null;try{const out=decodePage(p);if(out.slug!==slug)return null;return out;}catch{return null;}
});
export async function listDynamicPages(){
 if(!firebaseConfigured)return [];
 const snap=await col().select('draft.title','published.title','live','trashed').get();
 return snap.docs.map(d=>({slug:d.id,title:String(d.data().draft?.title??d.data().published?.title??d.id),published:d.data().live===true&&!d.data().trashed,trashed:d.data().trashed===true}));
}
export const publicDynamicPages=cache(async ()=>{
 if(!firebaseConfigured)return [];
 // Read only listing metadata; never download page bodies for every footer render.
 const snap=await col().where('live','==',true).select('published.slug','published.title','published.noindex','published.footer','published.menu','published.showHeader','published.showFooter','trashed').get();
 return snap.docs.flatMap(d=>{const p=d.data().published;if(d.data().trashed||!p||!validSlug(p.slug)||p.slug!==d.id||typeof p.title!=='string')return [];return [{slug:p.slug,title:p.title,noindex:p.noindex!==false,footer:p.footer===true,menu:p.menu===true&&!legalSlug(p.slug),showHeader:legalSlug(p.slug)||p.showHeader!==false,showFooter:legalSlug(p.slug)||p.showFooter!==false}];});
});
export async function getDraft(slug:string){if(!validSlug(slug))return null;const d=await col().doc(slug).get();const p=d.data()?.draft;return p&&!d.data()?.trashed?decodePage(p):null;}
export async function getHistory(slug:string){if(!validSlug(slug))return [];const s=await col().doc(slug).collection('revisions').orderBy('at','desc').limit(20).get();return s.docs.map(d=>({id:d.id,at:Number(d.data().at),action:String(d.data().action)}));}
export async function saveDynamicPage(input:unknown, mode:'draft'|'publish', existingSlug:string|null){
 const page=validatePage(input);if(existingSlug===null&&!canCreateSlug(page.slug))throw Error('This URL is reserved for an existing website route. Choose a different handle.');if(existingSlug!==null&&existingSlug!==page.slug)throw Error('Existing URL handles cannot be renamed; use the existing URL redirects tool after creating a new page.');
 if(mode==='publish'&&!page.blocks.some(b=>b.kind==='table'?b.rows.some(r=>r.some(c=>c.trim())):b.runs.some(r=>r.text.trim())))throw Error('Add content before publishing.');
 const db=adminDb(), ref=col().doc(page.slug);
 await db.runTransaction(async tx=>{const old=await tx.get(ref);if(existingSlug===null&&old.exists)throw Error('This URL handle already exists. Open it to edit.');if(existingSlug!==null&&!old.exists)throw Error('Page not found.');
 const previous=old.data();if(previous?.trashed)throw Error('Restore this page from Trash before editing.');if(mode==='publish'){const redirectDoc=await tx.get(db.collection('settings').doc('urlRedirects'));const rules=redirectDoc.data()?.rules;if(Array.isArray(rules)&&rules.some((r:any)=>r?.enabled===true&&r.from===pagePath(page.slug)))throw Error('This URL has an active redirect. Disable it before publishing.');}const encoded=encodePage(page);tx.set(ref,{draft:encoded,...(mode==='publish'?{published:encoded,live:true}:{}),updatedAt:Date.now()},{merge:true});
 if(previous?.draft)tx.create(ref.collection('revisions').doc(),{content:previous.draft,at:Date.now(),action:mode});
 });return page.slug;
}
export async function unpublishDynamicPage(slug:string){if(!validSlug(slug))throw Error('Invalid URL handle');const db=adminDb(),ref=col().doc(slug);await db.runTransaction(async tx=>{const d=await tx.get(ref);if(!d.exists)throw Error('Page not found');tx.update(ref,{published:null,live:false});});}
export async function restoreDynamicRevision(slug:string,id:string){if(!validSlug(slug)||!/^[A-Za-z0-9]{20}$/.test(id))throw Error('Invalid revision');const db=adminDb(),ref=col().doc(slug);await db.runTransaction(async tx=>{const old=await tx.get(ref);const rev=await tx.get(ref.collection('revisions').doc(id));if(!old.exists||old.data()?.trashed||!rev.exists)throw Error('Revision not found');const p=decodePage(rev.data()?.content);if(p.slug!==slug)throw Error('Revision mismatch');if(old.data()?.draft)tx.create(ref.collection('revisions').doc(),{content:old.data()?.draft,at:Date.now(),action:'restore'});tx.update(ref,{draft:encodePage({...p,updatedAt:Date.now()})});});}

export async function trashDynamicPage(slug:string, restore:boolean){
 if(!validSlug(slug))throw Error('Invalid URL handle');
 const db=adminDb(),ref=col().doc(slug);
 await db.runTransaction(async tx=>{const old=await tx.get(ref);if(!old.exists)throw Error('Page not found');const data=old.data();
 if(restore){if(!data?.trashed)throw Error('Page is not in Trash');tx.update(ref,{trashed:false,live:false,published:null});}
 else{if(data?.draft)tx.create(ref.collection('revisions').doc(),{content:data.draft,at:Date.now(),action:'trash'});tx.update(ref,{trashed:true,live:false,published:null});}
 });
}
