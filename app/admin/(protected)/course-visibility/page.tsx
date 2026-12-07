import Link from 'next/link';
import { FieldPath, FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { auditContent } from '@/lib/admin-audit';
import { slugify } from '@/lib/slug';
import { Card, PageHeader, Notice, btnDark, btnLight } from '@/components/admin/ui';
import { ConfirmButton } from '@/components/admin/ConfirmButton';
const path='/admin/course-visibility';
const validId=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
const slugFor=(d:Record<string,unknown>,id:string)=>typeof d.slug==='string'&&d.slug?d.slug:slugify(typeof d.title==='string'?d.title:'')||id;
const hidden=(d:Record<string,unknown>)=>d.hidden===true||d.published===false||d.visible===false;
const invalid=()=>redirect(`${path}?error=invalid`);
async function updateVisibility(form:FormData){
  'use server';
  const actor=await requireAdmin();const id=form.get('id'),intent=form.get('intent');
  if(!validId(id)||(intent!=='hide'&&intent!=='publish'))return invalid();
  try{
    const db=adminDb(),col=db.collection('courses'),ref=col.doc(id);
    await db.runTransaction(async tx=>{
      const old=await tx.get(ref),data=old.data();if(!data)throw Error('Missing course');
      if(intent==='publish'){
        const slug=slugFor(data,id);if(!/^[a-z0-9-]{1,120}$/.test(slug)||typeof data.title!=='string'||!data.title.trim())throw Error('Invalid course identity');
        const snap=await tx.get(col.select('slug','title'));
        if(snap.docs.some(d=>d.id!==id&&slugFor(d.data(),d.id)===slug))throw Error('Duplicate course URL');
      }
      tx.update(ref,{hidden:intent==='hide',...(intent==='publish'?{published:true,visible:true,slug:slugFor(data,id)}:{}),updatedAt:FieldValue.serverTimestamp()});
      auditContent(tx,actor.uid,'content-edited','courses');
    });
  }catch(e){console.error('Course visibility update failed',e);redirect(`${path}?error=save`);}
  revalidatePath('/','layout');revalidatePath('/sitemap.xml');redirect(`${path}?saved=1`);
}
async function restoreImportRevision(form:FormData){
  'use server';
  const actor=await requireAdmin();const id=form.get('id'),version=form.get('version');
  if(!validId(id)||typeof version!=='string'||! /^[A-Za-z0-9]{20}$/.test(version))return invalid();
  try{
    const db=adminDb(),ref=db.collection('courses').doc(id),versions=db.collection('contentHistory').doc(`courses--${id}`).collection('versions');
    await db.runTransaction(async tx=>{
      const [current,old]=await Promise.all([tx.get(ref),tx.get(versions.doc(version))]);const data=current.data(),saved=old.data();
      if(!data||saved?.reason!=='bulk-import'||!saved.snapshot||typeof saved.snapshot!=='object')throw Error('Missing import revision');
      if(Buffer.byteLength(JSON.stringify(data),'utf8')>800_000)throw Error('Current record exceeds revision size limit');
      tx.create(versions.doc(),{snapshot:data,actor:actor.uid,reason:'bulk-import',createdAt:FieldValue.serverTimestamp()});
      // Restore the saved course content, but keep the current stable URL. Never republish automatically.
      tx.set(ref,{...saved.snapshot,slug:slugFor(data,id),hidden:true,admissionOpen:false,updatedAt:FieldValue.serverTimestamp()});
      auditContent(tx,actor.uid,'revision-restored','courses');
    });
  }catch(e){console.error('Course revision restore failed',e);redirect(`${path}?error=restore`);}
  revalidatePath('/','layout');revalidatePath('/sitemap.xml');redirect(`${path}?id=${encodeURIComponent(id)}&saved=1`);
}
export const dynamic='force-dynamic';
export default async function CourseVisibility({searchParams}:{searchParams:Promise<{after?:string;id?:string;saved?:string;error?:string}>}){
  await requireAdmin();const p=await searchParams,db=adminDb(),col=db.collection('courses');
  let query=col.select('title','slug','hidden','published','visible','admissionOpen').orderBy(FieldPath.documentId()).limit(51);
  if(validId(p.after))query=query.startAfter(p.after);
  const [snap,versions]=await Promise.all([query.get(),validId(p.id)?db.collection('contentHistory').doc(`courses--${p.id}`).collection('versions').orderBy('createdAt','desc').limit(20).get():Promise.resolve(null)]);
  const rows=snap.docs.slice(0,50);
  return <><PageHeader title="Course visibility & import revisions" crumb={{label:'Courses',href:'/admin/content/courses'}} actions={<><Link className={btnLight} href="/admin/content/courses/new">New private draft</Link><Link className={btnLight} href="/admin/recovery">Content recovery</Link><Link className={btnLight} href="/admin/import-history">Import history</Link></>}/>
    {p.saved&&<Notice kind="success">Course updated. Hidden courses are removed from public listings and cannot be enrolled in.</Notice>}{p.error&&<Notice kind="error">Could not complete this action. Check the course, URL uniqueness and revision size.</Notice>}
    <p className="mb-5 text-sm text-[#616161]">Existing public courses retain their visibility until you change it here. Drafts are not public. Restoring a revision keeps the current URL, closes admissions and creates a private draft.</p>
    <Card className="divide-y">{rows.map(doc=>{const d=doc.data(),draft=hidden(d);return <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div className="min-w-0"><p className="break-words font-semibold">{String(d.title||'Untitled')}</p><p className="text-xs text-[#616161]">{draft?'Private draft':'Public'} · {String(d.slug||'')}</p></div><div className="flex flex-wrap items-center gap-2"><Link className={btnLight} href={`/admin/content/courses/${encodeURIComponent(doc.id)}`}>Edit</Link><Link className={btnLight} href={`${path}?id=${encodeURIComponent(doc.id)}#revisions`}>Import revisions</Link><Link className={btnLight} href={`/admin/recovery?collection=courses&id=${encodeURIComponent(doc.id)}`}>All revisions</Link><form action={updateVisibility}><input type="hidden" name="id" value={doc.id}/><input type="hidden" name="intent" value={draft?'publish':'hide'}/><ConfirmButton className={btnDark} message={draft?'Publish this course to the website?':'Hide this course from the public website?'}>{draft?'Publish':'Move to draft'}</ConfirmButton></form></div></div>;})}{!rows.length&&<p className="p-4 text-sm">No courses on this page.</p>}</Card>
    <div className="my-4 flex gap-3">{p.after&&<Link className={btnLight} href={path}>First page</Link>}{snap.size>50&&<Link className={btnLight} href={`${path}?after=${encodeURIComponent(rows[49].id)}`}>Next page</Link>}</div>
    {validId(p.id)&&versions&&<Card className="p-5" ><section id="revisions"><h2 className="mb-3 text-lg font-semibold">Latest import revisions</h2>{!versions.docs.some(v=>v.data().reason==='bulk-import')&&<p className="text-sm">No import revisions yet.</p>}{versions.docs.filter(v=>v.data().reason==='bulk-import').map(v=>{const d=v.data();return <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 border-t py-3"><div><p className="font-medium">{String(d.snapshot?.title||'Course revision')}</p><p className="text-xs text-[#616161]">{d.createdAt?.toDate?.().toISOString()||'Date unavailable'}</p></div><form action={restoreImportRevision}><input type="hidden" name="id" value={p.id}/><input type="hidden" name="version" value={v.id}/><ConfirmButton className={btnLight} message="Restore this revision as a draft and close admissions?">Restore as draft</ConfirmButton></form></div>;})}</section></Card>}
  </>;
}
