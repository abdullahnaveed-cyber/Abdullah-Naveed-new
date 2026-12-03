import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { getPageSeo } from '@/lib/page-seo';
import { seoPages } from '@/lib/seo-fields';
import { auditListings } from '@/lib/seo-audit';
import { NOINDEX } from '@/data/site';
import { Badge,Card,CardHeader,PageHeader,Stat,btnLight } from '@/components/admin/ui';
export const dynamic='force-dynamic';
export default async function SeoAuditPage(){
 await requireAdmin();const inputs=await Promise.all(seoPages.map(async p=>{try{return {key:p.key,values:await getPageSeo(p.key,true)};}catch{return {key:p.key,values:null};}}));const rows=auditListings(inputs);
 return <><PageHeader title="SEO health · listings" crumb={{label:'Search engine listings',href:'/admin/seo'}} actions={<Link className={btnLight} href="/admin/seo">Edit listings</Link>}/><p className="mb-5 text-sm text-[#616161]">Read-only review of saved custom metadata for the 12 main pages. Blank fields use existing defaults; these checks do not crawl the live website or measure rankings. Length suggestions are editorial guidelines, not Google limits.</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><Stat label="Checked" value={rows.filter(r=>r.available).length}/><Stat label="Needs review" value={rows.filter(r=>r.available&&r.review.length).length}/><Stat label="Not checked" value={rows.filter(r=>!r.available).length}/></div>
 <Card className="mt-5"><CardHeader title="Saved metadata"/><div className="divide-y">{rows.map(r=><div key={r.key} className="grid gap-3 p-4 sm:grid-cols-[minmax(110px,1fr)_minmax(0,2fr)_auto] sm:items-center"><div><h2 className="text-sm font-semibold">{r.label}</h2><p className="text-xs text-[#616161]">{r.path}</p>{r.key==='cv'&&<Badge>Private indexing policy: noindex</Badge>}</div><div className="min-w-0 text-sm">{!r.available?<Badge>Not checked</Badge>:r.review.length?<><Badge tone="warning">Review</Badge><p className="mt-1 break-words text-xs text-[#616161]">{r.review.join(' · ')}</p></>:<Badge tone="success">Custom fields present</Badge>}</div><Link className={btnLight} href={'/admin/seo?page='+r.key}>Edit</Link></div>)}</div></Card>
 <Card className="mt-5 p-5"><h2 className="text-sm font-semibold">Technical checks</h2><p className="mt-2 text-sm">Global indexing policy: {NOINDEX?'Noindex enabled':'Indexing permitted by global settings'}. The CV remains excluded.</p><p className="mt-2 text-sm text-[#616161]">Live canonical, link, schema, image alt text, detail records and crawler checks are not audited in this release.</p><div className="mt-4 flex flex-wrap gap-2"><a className={btnLight} href="/robots.txt" target="_blank" rel="noreferrer">Inspect robots.txt</a><a className={btnLight} href="/sitemap.xml" target="_blank" rel="noreferrer">Inspect sitemap</a></div></Card></>;
}
