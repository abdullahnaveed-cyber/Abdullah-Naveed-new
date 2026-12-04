import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { AUDIT_COLLECTION } from '@/lib/admin-audit';
import { PageHeader, Card, btnLight } from '@/components/admin/ui';
export const dynamic='force-dynamic';
export default async function AuditPage() {
  await requireAdmin();
  const snap=await adminDb().collection(AUDIT_COLLECTION).orderBy('createdAt','desc').limit(50).get().catch(()=>null);
  return <><PageHeader title="Administrative audit" actions={<Link className={btnLight} href="/admin/security">Security</Link>}/><p className="mb-4 text-sm text-[#616161]">Latest 50 recorded session creations, versioned content changes, recoveries and backup exports. This is not a complete or tamper-proof audit trail. No passwords, content snapshots or customer data are recorded. Configure Firestore TTL on adminAuditEvents.expiresAt for 90-day retention.</p><Card className="overflow-x-auto">{!snap?<p className="p-5 text-sm">Audit storage unavailable.</p>:snap.empty?<p className="p-5 text-sm">No events yet.</p>:<table className="w-full text-left text-sm"><thead className="border-b"><tr>{['Date (UTC)','Action','Role','Actor UID','Collection'].map(h=><th key={h} className="p-3 font-medium">{h}</th>)}</tr></thead><tbody>{snap.docs.map(doc=>{const d=doc.data();return <tr key={doc.id} className="border-b last:border-0"><td className="whitespace-nowrap p-3">{d.createdAt?.toDate?.().toISOString?.()??'—'}</td><td className="p-3">{String(d.action??'')}</td><td className="p-3">{String(d.role??'')}</td><td className="break-all p-3">{String(d.actor??'')}</td><td className="p-3">{String(d.collection??'—')}</td></tr>})}</tbody></table>}</Card></>;
}
