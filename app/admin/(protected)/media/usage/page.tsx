import Link from 'next/link';
import {notFound} from 'next/navigation';
import {FieldPath} from 'firebase-admin/firestore';
import {adminDb} from '@/lib/firebase-admin';
import {requireAdmin} from '@/lib/admin-auth';
import {mediaId,validateMedia} from '@/lib/media-policy';
import {listCursor} from '@/lib/admin-list-policy';
import {usageCollections,usageCollection,USAGE_PAGE_SIZE,matchingFields,usageRecordHref} from '@/lib/media-usage-policy';
import {Card,PageHeader,btnLight,btnDark,input} from '@/components/admin/ui';
export const dynamic='force-dynamic';
export default async function UsagePage({searchParams}:{searchParams:Promise<{id?:string;collection?:string;after?:string}>}){
 await requireAdmin();const p=await searchParams;if(!mediaId(p.id))notFound();
 const id=p.id,key=usageCollection(p.collection)?p.collection:'courses';const db=adminDb();
 const media=(await db.collection('adminMedia').doc(id).get()).data();const asset=media&&validateMedia(media.name,media.image);if(!asset)notFound();
 let q=db.collection(key).select('title','name','caption','student',...usageCollections[key]).orderBy(FieldPath.documentId()).limit(USAGE_PAGE_SIZE+1);if(listCursor(p.after))q=q.startAfter(p.after);
 const snap=await q.get(),rows=snap.docs.slice(0,USAGE_PAGE_SIZE);
 const matches=rows.flatMap(doc=>{const d=doc.data();const fields=matchingFields(key,d,asset.image);return fields.length?[{id:doc.id,title:String(d.title||d.name||d.caption||doc.id),fields}]:[];});
 const href=(after?:string)=>{const params=new URLSearchParams({id,collection:key});if(after)params.set('after',after);return '/admin/media/usage?'+params.toString();};
 return <><PageHeader title="Find image usage" crumb={{label:'Media library',href:'/admin/media'}}/><Card className="mb-4 p-4"><div className="flex flex-wrap items-center gap-4"><img src={`/api/admin/media/${encodeURIComponent(id)}`} alt="" className="h-20 w-28 rounded-md bg-[#f5f5f5] object-contain"/><div><p className="font-semibold break-words">{asset.name}</p><p className="mt-1 text-sm text-[#616161]">Read-only exact-copy check. Each scan reads at most 11 records. Cropped, recompressed, externally hosted and rich-editor embedded copies are not detected. No matches does not establish that deletion is safe.</p></div></div></Card>
 <Card className="mb-4 p-4"><form action="/admin/media/usage" method="get" className="flex flex-wrap items-end gap-3"><input type="hidden" name="id" value={id}/><label className="text-sm font-medium">Scan collection<select name="collection" defaultValue={key} className={`${input} mt-1`}>{Object.keys(usageCollections).map(k=><option key={k} value={k}>{k}</option>)}</select></label><button className={btnDark}>Scan first page</button></form></Card>
 <Card className="divide-y"><div className="p-4"><p className="font-semibold">{matches.length} matching records on this page</p><p className="mt-1 text-xs text-[#616161]">{rows.length} scanned in {key}. Continue through each database page and collection as needed.</p></div>{matches.map(row=><div key={row.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-medium break-words">{row.title}</p><p className="text-xs text-[#616161]">Fields: {row.fields.join(', ')}</p></div><Link href={usageRecordHref(key,row.id)} className={btnLight}>Edit record</Link></div>)}</Card>
 <nav aria-label="Scan pages" className="mt-4 flex flex-wrap gap-2">{p.after&&<Link href={href()} prefetch={false} className={btnLight}>First page</Link>}{snap.size>USAGE_PAGE_SIZE&&<Link href={href(rows[rows.length-1].id)} prefetch={false} className={btnDark}>Scan next page</Link>}<Link href="/admin/media" className={btnLight}>Back to media</Link></nav></>;
}
