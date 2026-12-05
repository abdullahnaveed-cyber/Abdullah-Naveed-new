import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { Badge, Card, Notice, PageHeader, btnDark, btnLight } from '@/components/admin/ui';
import { ProfitCalculator } from '@/components/calculator/ProfitCalculator';
import { BUSINESS_TYPES, SELLING_MODELS, readProfitVisibility, type VisibilityKey } from '@/lib/profit-suite';
import { saveProfitVisibility } from './actions';
export const dynamic='force-dynamic';
export default async function ProfitCalculatorAdmin({searchParams}:{searchParams:Promise<{saved?:string;error?:string}>}){
  await requireAdmin();
  const query=await searchParams;
  let available=firebaseConfigured,visibility=readProfitVisibility(null);
  if(available){try{visibility=readProfitVisibility((await adminDb().collection('pages').doc('profit-calculator').get()).data());}catch{available=false;}}
  const publicNow=visibility.publicBusinesses.length>0;
  function control(mode:VisibilityKey|'master',on:boolean){return <form action={saveProfitVisibility}><input type="hidden" name="mode" value={mode}/><button className={on?btnLight:btnDark} name="visible" value={on?'false':'true'} disabled={!available} type="submit" aria-label={`${on?'Disable':'Enable'} ${mode}`}>{on?'Hide':'Enable'}</button></form>;}
  return <><PageHeader title="Profit Calculator Suite" badges={<Badge tone={!available?'warning':publicNow?'success':'neutral'}>{!available?'Unavailable':publicNow?'Public':'Hidden'}</Badge>} actions={publicNow?<Link href="/profit-calculator" className={btnLight}>View public page</Link>:undefined}/>
    {query.saved&&available&&<Notice kind="success">Visibility saved.</Notice>}{(query.error||!available)&&<Notice kind="error">{!available?'Visibility storage unavailable. Public page is blocked when visibility cannot be read.':'Could not save or refresh visibility.'}</Notice>}
    <Card className="mb-6 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Master public visibility</h2><p className="mt-1 text-sm text-[#616161]">{visibility.master?'Master enabled':'Master hidden'} · {visibility.publicBusinesses.length} public business types</p></div>{control('master',visibility.master)}</div><p className="my-4 text-sm text-[#616161]">All business types and selling models require explicit enabling. Master off blocks the whole public route. Enable E-Commerce and at least one selling model to publish it. Private preview always includes every calculator.</p>
      <div className="divide-y divide-[#ebebeb]">{BUSINESS_TYPES.map(b=><div key={b.id} className="py-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-medium">{b.name}</p><p className="text-xs text-[#616161]">{visibility.publicBusinesses.includes(b.id)?'Public':visibility.enabled.includes(b.id)?'Enabled, not public':'Hidden'}</p></div>{control(b.id,visibility.enabled.includes(b.id))}</div>{b.id==='ecommerce'&&<div className="mt-3 space-y-2 border-l border-[#ebebeb] pl-4">{SELLING_MODELS.map(m=><div key={m.id} className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm">{m.name}</p><p className="text-xs text-[#616161]">{visibility.publicModels.includes(m.id)?'Public':visibility.enabled.includes(m.id)?'Enabled, not public':'Hidden'}</p></div>{control(m.id,visibility.enabled.includes(m.id))}</div>)}</div>}</div>)}</div>
    </Card><p className="mb-4 text-sm font-medium text-[#616161]">Private preview — all calculators available; inputs and reports stay on your device.</p><ProfitCalculator/></>;
}
