import Link from 'next/link';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {IMPORT_BATCHES} from '@/lib/import-batches';
import {validBatchId,readBatchChanges,importCollection} from '@/lib/import-batch-policy';
import {Card,PageHeader,Notice,btnLight,btnDanger} from '@/components/admin/ui';
import {ConfirmButton} from '@/components/admin/ConfirmButton';
import {undoImport} from './actions';
export const dynamic='force-dynamic';
const path='/admin/import-history';
export default async function ImportHistory({searchParams}:{searchParams:Promise<{after?:string;saved?:string;error?:string}>}){
 await requireAdmin();const p=await searchParams,col=adminDb().collection(IMPORT_BATCHES);
 let query=col.orderBy('createdAt','desc');
 if(validBatchId(p.after)){const cursor=await col.doc(p.after).get();if(cursor.exists)query=query.startAfter(cursor);}
 const snap=await query.limit(21).get(),rows=snap.docs.slice(0,20);
 return <><PageHeader title="Bulk import history" actions={<><Link className={btnLight} href="/admin/content/courses">Courses</Link><Link className={btnLight} href="/admin/content/services">Services</Link><Link className={btnLight} href="/admin/recovery">Content recovery</Link></>}/>
 {p.saved&&<Notice kind="success">{p.saved}</Notice>}{p.error&&<Notice kind="error">{p.error}</Notice>}
 <p className="mb-5 text-sm text-[#616161]">History starts with imports made after this update. Rollback archives newly created records and restores updated records as private drafts. All records must still be unchanged since the import; otherwise the entire rollback is blocked. Large batches may require individual recovery.</p>
 <Card className="divide-y">{rows.length===0&&<p className="p-6 text-sm">No recorded imports yet.</p>}{rows.map(doc=>{const d=doc.data(),changes=readBatchChanges(d.changes);return <div key={doc.id} className="space-y-3 p-4 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold capitalize">{importCollection(d.collection)?d.collection:'Unknown'} · {String(d.mode??'')}</h2><p className="mt-1 text-xs text-[#616161]">{d.createdAt?.toDate?.().toISOString()??'Date unavailable'} · {d.status==='rolled-back'?'Rolled back':'Completed'}</p><p className="mt-2 text-sm">{changes?.filter(c=>c.kind==='created').length??0} added · {changes?.filter(c=>c.kind==='updated').length??0} updated</p></div>{d.status==='complete'&&changes&&<form action={undoImport}><input type="hidden" name="id" value={doc.id}/><ConfirmButton className={btnDanger} message="Archive all newly imported records and restore all updated records as private drafts? This only succeeds if none were changed later.">Roll back import</ConfirmButton></form>}</div>{changes&&<details className="text-sm"><summary className="cursor-pointer">Affected record IDs</summary><ul className="mt-2 space-y-1">{changes.map(c=><li className="break-all" key={c.id}>{c.kind} · {c.id}</li>)}</ul></details>}</div>})}</Card>
 <nav className="mt-4 flex gap-2" aria-label="Import history pages">{p.after&&<Link className={btnLight} href={path}>First page</Link>}{snap.size>20&&<Link className={btnLight} href={`${path}?after=${encodeURIComponent(rows[19].id)}`}>Next page</Link>}</nav></>;
}
