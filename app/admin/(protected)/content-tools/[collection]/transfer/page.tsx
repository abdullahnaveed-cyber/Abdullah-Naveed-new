import Link from 'next/link';
import {notFound} from 'next/navigation';
import {FieldPath} from 'firebase-admin/firestore';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {canTransfer,MAX_TRANSFER_ROWS} from '@/lib/content-transfer';
import {collections} from '@/lib/admin-collections';
import {Card,PageHeader,Notice,btnDark,btnLight,input} from '@/components/admin/ui';
import {ConfirmButton} from '@/components/admin/ConfirmButton';
import {importContent} from './actions';
export default async function TransferPage({params,searchParams}:{params:Promise<{collection:string}>;searchParams:Promise<{error?:string;after?:string}>}){
  await requireAdmin();const {collection}=await params;if(!canTransfer(collection))notFound();
  const {error,after}=await searchParams;const cursor=after&&/^[A-Za-z0-9_-]{1,80}$/.test(after)?after:'';
  let q=adminDb().collection(collection).orderBy(FieldPath.documentId());if(cursor)q=q.startAfter(cursor);
  const snap=await q.limit(MAX_TRANSFER_ROWS+1).get(),rows=snap.docs.slice(0,MAX_TRANSFER_ROWS),path=`/admin/content-tools/${collection}/transfer`;
  return <><PageHeader title={`Content transfer · ${collections[collection].label}`} actions={<Link className={btnLight} href={`/admin/content/${collection}`}>Back to records</Link>}/>{error&&<Notice kind="error">{error}</Notice>}<div className="grid gap-4 lg:grid-cols-2"><Card className="p-5"><h2 className="font-semibold">Export text content</h2><p className="my-3 text-sm text-[#616161]">Download up to 20 records per file, including supported text and SEO fields. Images, gallery photos, video links, private metadata and publication flags are intentionally excluded. This is not a full backup.</p><ul className="mb-4 max-h-72 divide-y overflow-auto text-sm">{rows.map(d=><li key={d.id} className="py-2 break-words">{String(d.get('title')??d.get('name')??d.get('q')??d.id)}</li>)}</ul><div className="flex flex-wrap gap-2">{rows.length>0&&<a className={btnDark} href={`/api/admin/content-export?collection=${collection}${cursor?`&after=${encodeURIComponent(cursor)}`:''}`}>Download JSON ({rows.length})</a>}{snap.size>MAX_TRANSFER_ROWS&&<Link className={btnLight} href={`${path}?after=${encodeURIComponent(rows[rows.length-1].id)}`}>Next records</Link>}{cursor&&<Link className={btnLight} href={path}>First records</Link>}</div></Card><Card className="p-5"><h2 className="font-semibold">Import private drafts</h2><p className="my-3 text-sm text-[#616161]">Use a matching website-content-v1 JSON file with 1–20 records, maximum 1.8 MB. Existing or archived record IDs are never overwritten. Articles and activities use slugs; other collections use the exported ID. Imported records are hidden or private until reviewed.</p><form action={importContent} className="space-y-3"><input type="hidden" name="collection" value={collection}/><label className="block text-sm">JSON file<input type="file" accept=".json,application/json" required name="file" className={input}/></label><ConfirmButton className={btnDark} message="Import these records as private drafts? No existing records will be overwritten.">Import drafts</ConfirmButton></form></Card></div></>;
}
