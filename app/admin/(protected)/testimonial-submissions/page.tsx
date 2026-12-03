import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { parseSubmission, type ReviewStatus } from '@/lib/testimonial-submissions';
import { Card, Badge, Notice, PageHeader, btnDark, btnLight, btnDanger } from '@/components/admin/ui';
import { Star } from '@/components/icons/FilledIcons';
import { reviewTestimonial } from './actions';
export const dynamic = 'force-dynamic';
export default async function TestimonialInbox({searchParams}:{searchParams:Promise<{status?:string;saved?:string;error?:string}>}) {
  await requireAdmin();
  const params = await searchParams;
  const status: ReviewStatus = params.status==='approved'||params.status==='rejected'?params.status:'pending';
  const snapshot = await adminDb().collection('testimonialSubmissions').where('status','==',status).limit(101).get();
  const rows=snapshot.docs.slice(0,100).map(doc=>({id:doc.id,raw:doc.data(),data:parseSubmission(doc.data())}));
  return <><PageHeader title="Testimonial submissions" crumb={{label:'Testimonials',href:'/admin/content/testimonials'}} actions={<><Link href="/testimonials" target="_blank" rel="noopener noreferrer" className={btnLight}>Open public form</Link><Link href="/admin/content/testimonials" className={btnLight}>Manage published testimonials</Link></>}/>
    <Card className="mb-5 p-5"><h2 className="font-semibold">Review before publishing</h2><p className="mt-2 text-sm text-[#616161]">Public feedback stays in this private inbox until you approve it. Email addresses are never copied to public testimonials. All ratings are eligible for approval, including negative feedback.</p></Card>
    {params.error && <Notice kind="error">Could not complete the review. The request may already have been reviewed, or the save failed. Refresh and try again.</Notice>}
    {params.saved && <Notice kind="success">{params.saved==='approved'?'Approved. The testimonial is now eligible for the enabled website sections.':'Rejected. The testimonial remains private.'}</Notice>}
    <nav aria-label="Submission status" className="mb-5 flex flex-wrap gap-2">{(['pending','approved','rejected'] as const).map(s=><Link key={s} href={'/admin/testimonial-submissions?status='+s} aria-current={status===s?'page':undefined} className={status===s?btnDark:btnLight}>{s==='pending'?'Pending review':s==='approved'?'Approved':'Rejected'}</Link>)}</nav>
    <p className="mb-3 text-sm text-[#616161]">Showing {rows.length}{snapshot.size>100?'+ (first 100)':''} {status} submissions.</p>
    {!rows.length&&<Card className="p-8 text-center text-sm text-[#616161]">No {status} submissions.</Card>}
    <div className="grid gap-4 lg:grid-cols-2">{rows.map(({id,raw,data})=><Card key={id} className="p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h2 className="break-words font-semibold">{data?.name||'Invalid submission'}</h2><p className="break-words text-sm text-[#616161]">{data?.audience}{data?.role?' · '+data.role:''}</p></div><Badge tone={status==='pending'?'warning':status==='approved'?'success':'neutral'}>{status}</Badge></div>{data&&<><div className="mt-4 flex items-center gap-1 text-[#9a6b0b]" aria-label={`${data.rating} out of 5 stars`}>{[1,2,3,4,5].map(n=><Star key={n} size={17} fill={n<=data.rating?'currentColor':'none'} aria-hidden="true"/>)}<span className="ml-2 text-sm">{data.rating}/5</span></div><blockquote className="mt-4 whitespace-pre-wrap break-words rounded-lg bg-[#f6f6f7] p-4 text-sm leading-relaxed">{data.quote}</blockquote><p className="mt-3 break-all text-xs text-[#616161]">Private contact: {data.email}</p><p className="mt-1 text-xs text-[#616161]">Publication consent recorded</p></>}{status==='pending'?<form action={reviewTestimonial} className="mt-5 flex flex-wrap gap-2"><input type="hidden" name="id" value={id}/><button name="decision" value="approve" disabled={!data} className={btnDark}>Approve & publish</button><button name="decision" value="reject" className={btnDanger}>Reject</button></form>:status==='approved'&&typeof raw.publishedId==='string'&&<Link className={`${btnLight} mt-5`} href={'/admin/content/testimonials/'+encodeURIComponent(raw.publishedId)}>Manage public record</Link>}</Card>)}</div>
  </>;
}
