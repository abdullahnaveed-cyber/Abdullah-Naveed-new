import Link from 'next/link';
import {notFound} from 'next/navigation';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {collections} from '@/lib/admin-collections';
import {canReorder,MAX_ORDER_RECORDS,sortRecords} from '@/lib/content-order-policy';
import {ContentOrder} from '@/components/admin/ContentOrder';
import {PageHeader,Notice,btnLight} from '@/components/admin/ui';
export default async function OrderPage({params,searchParams}:{params:Promise<{collection:string}>;searchParams:Promise<{error?:string}>}){
  await requireAdmin();const {collection}=await params;if(!canReorder(collection))notFound();
  const {error}=await searchParams;const cfg=collections[collection];const snap=await adminDb().collection(collection).limit(MAX_ORDER_RECORDS+1).get();
  const rows=sortRecords(snap.docs.map(d=>({id:d.id,order:d.get('order'),label:cfg.listLabel(d.data())||d.id})));
  return <><PageHeader title={`Display order · ${cfg.label}`} actions={<Link className={btnLight} href={`/admin/content/${collection}`}>Back to records</Link>}/><p className="mb-4 text-sm text-[#616161]">Drag records or use the arrow buttons, then save. This changes their stored display order, not their publication status.</p>{error&&<Notice kind="error">Order not saved. The collection may have changed; review the latest list and try again.</Notice>}{rows.length>MAX_ORDER_RECORDS?<Notice kind="error">This tool supports up to {MAX_ORDER_RECORDS} records per collection. No records changed.</Notice>:rows.length?<ContentOrder key={JSON.stringify(rows.map(r=>r.id))} collection={collection} initial={rows}/>:<p className="text-sm">No records to reorder.</p>}</>;
}
