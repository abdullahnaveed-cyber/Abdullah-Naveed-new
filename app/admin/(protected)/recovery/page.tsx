import {ConfirmButton} from "@/components/admin/ConfirmButton";
import Link from 'next/link';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {recoverable,recoveryId} from '@/lib/content-recovery';
import {Card,PageHeader,Notice,btnLight,btnDark} from '@/components/admin/ui';
import {recoverContent} from './actions';
export const dynamic='force-dynamic';
export default async function RecoveryPage({searchParams}:{searchParams:Promise<{collection?:string;id?:string;error?:string;after?:string}>}){
 await requireAdmin();const p=await searchParams,db=adminDb();const key=p.collection,id=p.id;
 const recordMode=recoverable(key)&&recoveryId(id);
 const base=recordMode?db.collection('contentHistory').doc(`${key}--${id}`).collection('versions'):db.collection('contentTrash');
 let q=base.orderBy('createdAt','desc');if(p.after&&/^[A-Za-z0-9_-]{1,170}$/.test(p.after)){const cursor=await base.doc(p.after).get();if(cursor.exists)q=q.startAfter(cursor);}
 const snap=await q.limit(21).get();const rows=snap.docs.slice(0,20);
 const current=recordMode?(await db.collection(key).doc(id).get()).data():undefined;
 const path=recordMode?`/admin/recovery?collection=${key}&id=${id}`:'/admin/recovery';
 return <><PageHeader title={recordMode?'Revision history':'Content recovery'} actions={<Link className={btnLight} href={recordMode?`/admin/content/${key}/${id}`:'/admin/content/posts'}>Back to content</Link>}/><p className="mb-4 text-sm text-[#616161]">Blog posts and activities only. Restored content is always an unpublished draft. History starts with edits made after this update. Recovery records are private.</p>{p.error&&<Notice kind="error">Could not restore. The URL may already be occupied or the record unavailable.</Notice>}{current&&<Card className="mb-4 p-5"><h2 className="text-lg font-semibold">Private saved-content preview</h2><p className="mt-3 font-medium break-words">{String(current.title??'')}</p><p className="mt-3 whitespace-pre-wrap break-words text-sm">{String(current.content??current.description??'')}</p></Card>}<Card className="divide-y">{!rows.length&&<p className="p-6 text-sm">No recovery records on this page.</p>}{rows.map(doc=>{const d=doc.data(),k=recordMode?key:d.collection,r=recordMode?id:d.recordId;if(!recoverable(k)||!recoveryId(r))return null;return <div key={doc.id} className="p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><p className="font-medium break-words">{String(d.snapshot?.title??r)}</p><p className="text-xs text-[#616161]">{k} · {d.createdAt?.toDate?.().toISOString()??'Date unavailable'}</p></div><form action={recoverContent}><input type="hidden" name="collection" value={k}/><input type="hidden" name="id" value={r}/>{recordMode&&<input type="hidden" name="version" value={doc.id}/>}<ConfirmButton className={btnDark} message={recordMode?"Replace the current record with this revision as a private draft?":"Restore this record as a private draft?"}>Restore as draft</ConfirmButton></form></div><details className="mt-3 text-sm"><summary className="cursor-pointer">View saved text</summary><p className="mt-2 whitespace-pre-wrap break-words">{String(d.snapshot?.content??d.snapshot?.description??'')}</p></details></div>})}</Card>{snap.size>20&&<Link className={`${btnLight} mt-4`} href={`${path}${recordMode?'&':'?'}after=${encodeURIComponent(rows[19].id)}`}>Next page</Link>}{p.after&&<Link className={`${btnLight} mt-4 ml-2`} href={path}>First page</Link>}</>;
}
