import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { dailyQuotaUsage, quotaPolicy, type QuotaScope } from '@/lib/request-security';
import { Badge, Card, CardHeader, PageHeader, btnLight } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';
const services: {scope:QuotaScope; label:string; detail:string}[] = [
  {scope:'search',label:'Website search',detail:'Search requests admitted by the public search page. Configure SECURITY_SEARCH_DAILY_LIMIT to adjust the daily limit.'},
  {scope:'contact',label:'Contact & enrollment',detail:'Shared limit for contact, course enquiries, enrollment and newsletter forms.'},
  {scope:'chat',label:'Public AI assistant',detail:'Requests admitted to the assistant, not successful replies or actual token costs.'},
  {scope:'appointment',label:'Appointment requests',detail:'Submission attempts admitted by the booking API.'},
  {scope:'newsletter',label:'Newsletter requests',detail:'Subscription and code preference requests.'},
  {scope:'testimonial-preferences',label:'Testimonial preferences',detail:'Mailbox verification and withdrawal attempts.'},
  {scope:'automation-webhook',label:'Inbound automation',detail:'Authenticated inbound automation requests.'},
  {scope:'availability',label:'Appointment availability',detail:'Calendar availability lookup attempts.'},
];
export default async function SecurityPage(){
  await requireAdmin();
  const rows=await Promise.all(services.map(async service=>({...service,policy:quotaPolicy(service.scope),usage:await dailyQuotaUsage(service.scope)})));
  return <>
    <PageHeader title="Security & recovery" crumb={{label:'Dashboard',href:'/admin'}} actions={<Link href="/admin/security" className={btnLight}>Refresh status</Link>}/>
    <p className="mb-5 text-sm text-[#616161]">Monitor persistent request limits and prepare a safe recovery plan. No personal messages, IP addresses or API credentials are displayed here.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      {rows.map(row=><Card key={row.scope} className="p-5"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{row.label}</h2><Badge tone={row.usage===null?'warning':row.usage>=row.policy.daily?'critical':'neutral'}>{row.usage===null?'Not readable':row.usage>=row.policy.daily?'Limit reached':'Below limit'}</Badge></div><p className="mt-3 text-2xl font-semibold tabular-nums">{row.usage===null?'—':row.usage} <span className="text-sm font-normal text-[#616161]">/ {row.policy.daily} today (UTC)</span></p><progress className="mt-3 h-2 w-full accent-[#303030]" max={row.policy.daily} value={row.usage===null?undefined:Math.min(row.usage,row.policy.daily)} aria-label={`${row.label} daily quota`} /><p className="mt-3 text-sm text-[#616161]">{row.policy.visitor} requests per visitor per fixed 10-minute window.</p><p className="mt-1 text-xs text-[#616161]">{row.detail}</p></Card>)}
    </div>
    <Card className="mt-5"><CardHeader title="Protection and configuration"/><div className="space-y-3 p-5 text-sm text-[#303030]"><p>Limits are shared between server instances using Firestore transactions. Protected operations stop if the quota database is unavailable. A request count is not a monetary spending limit.</p><p>Daily limits can be changed in server environment variables: <code className="break-all">SECURITY_CONTACT_DAILY_LIMIT</code>, <code className="break-all">SECURITY_CHAT_DAILY_LIMIT</code>, <code className="break-all">SECURITY_APPOINTMENT_DAILY_LIMIT</code> and <code className="break-all">SECURITY_AVAILABILITY_DAILY_LIMIT</code>. Redeploy after changes.</p><p>Configure Firestore TTL on <code>requestQuotas.expiresAt</code> to remove expired rate-limit records. TTL deletion is not required for quota resets.</p></div></Card>
    <Card className="mt-5"><CardHeader title="Staff access and audit"/><div className="space-y-3 p-5 text-sm"><p>Existing admins retain full permissions. Legacy STAFF_UIDS grant the aggregate overview. STAFF_MANAGER_UIDS grant operations counts only; STAFF_EDITOR_UIDS grant content counts and private draft proposals, never direct publication or access to privileged admin routes. Configure immutable Firebase UIDs in the server environment.</p><div className="flex flex-wrap gap-2"><Link href="/admin/staff" className={btnLight}>Staff overview</Link><Link href="/admin/security/audit" className={btnLight}>Audit events</Link><Link href="/admin/staff-review" className={btnLight}>Staff draft review</Link></div></div></Card>
    <Card className="mt-5"><CardHeader title="Backup & restore" action={<Badge>Setup required</Badge>}/><div className="space-y-3 p-5 text-sm text-[#303030]"><p>Private content export is available for seven collections. This is not a full database backup. Use the managed Firestore backup service and verify a restore into an isolated database before modifying production.</p><p>Keep the source repository and environment secrets backed up separately. The credential encryption key is required to recover encrypted integration credentials.</p><div className="flex flex-wrap gap-2"><Link href="/admin/security/backup" className={btnLight}>Content backups</Link><a className={btnLight} href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer">Firebase console</a><a className={btnLight} href="https://firebase.google.com/docs/firestore/backups" target="_blank" rel="noopener noreferrer">Backup documentation</a></div></div></Card>
  </>;
}
