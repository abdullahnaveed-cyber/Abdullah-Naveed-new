import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getWorkspaceIdentity, SESSION_COOKIE } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { Card, btnLight } from '@/components/admin/ui';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {title:'Staff workspace',robots:{index:false,follow:false}};
async function signOut() {
  'use server';
  const jar = await cookies(); jar.delete(SESSION_COOKIE); jar.delete('admin_hint'); redirect('/admin/login');
}
const counters = [ ['leads','Total enquiries'], ['appointments','Total appointment requests'], ['posts','Total article records'], ['activities','Total activity records'] ] as const;
export default async function StaffPage() {
  const identity = await getWorkspaceIdentity();
  if (!identity) redirect('/admin/login');
  const rows = await Promise.all(counters.map(async ([collection,label]) => {
    try { const snap = await adminDb().collection(collection).count().get(); return {label,count:snap.data().count}; }
    catch { return {label,count:null}; }
  }));
  return <main className="mx-auto max-w-5xl px-5 py-12"><div className="mb-8 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-medium uppercase tracking-widest text-[#616161]">Read-only workspace</p><h1 className="mt-2 text-3xl font-semibold">Operations overview</h1></div><div className="flex gap-2">{identity.role==='admin'&&<Link href="/admin" className={btnLight}>Admin dashboard</Link>}<form action={signOut}><button className={btnLight}>Sign out</button></form></div></div><p className="mb-6 text-sm text-[#616161]">This workspace displays aggregate record counts only. No customer details, unpublished content, settings or editing permissions are available.</p><div className="grid gap-4 sm:grid-cols-2">{rows.map(row=><Card key={row.label} className="p-6"><p className="text-sm text-[#616161]">{row.label}</p><p className="mt-2 text-3xl font-semibold tabular-nums">{row.count===null?'Unavailable':row.count}</p></Card>)}</div><p className="mt-6 text-xs text-[#616161]">Counts include all statuses. Refresh this page for current values.</p></main>;
}
