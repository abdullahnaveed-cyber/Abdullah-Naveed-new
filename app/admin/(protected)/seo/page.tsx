import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { getPageSeo } from '@/lib/page-seo';
import { seoPages, readSeoFields, tagText } from '@/lib/seo-fields';
import { SITE_URL, site } from '@/data/site';
import { NOINDEX } from '@/data/site';
import { Card, PageHeader, Notice, btnLight } from '@/components/admin/ui';
import { SearchListing, TagsInput } from '@/components/admin/SearchListing';
import { SaveForm, RecordSaveButtons } from '@/components/admin/SaveForm';
import { savePageSeo } from './actions';
export default async function SeoPage({searchParams}:{searchParams:Promise<{page?:string;saved?:string}>}) {
  await requireAdmin();
  const query=await searchParams;
  const page=seoPages.find(p=>p.key===query.page)||seoPages[0];
  let values: Record<string,unknown>;
  try { values=await getPageSeo(page.key,true); } catch { return <><PageHeader title="Search engine listings"/><Notice kind="error">Could not load saved SEO settings. Check the database connection and reload before editing.</Notice></>; }
  const seo=readSeoFields(values);
  return <><PageHeader title="Search engine listings" actions={<><Link className={btnLight} href="/admin/seo/search-console">Search Console</Link><Link className={btnLight} href="/admin/seo/audit">SEO health audit</Link><Link className={btnLight} href={page.path} target="_blank">View page</Link></>}/>
    <p className="mb-5 text-sm text-[#616161]">Manage each page's search title and meta description separately from its public content. Individual services, courses, blog posts, projects and activities have their own search engine listing in their record forms.</p>
    {query.saved==='1'&&<Notice kind="success">Search engine listing saved.</Notice>}
    {(page.key==='cv'||page.key==='faq'||NOINDEX)&&<div className="mb-4 rounded-lg border border-[#ffd79d] bg-[#fff4df] p-3 text-sm">{page.key==='faq'?'The FAQ page is a private admin preview and cannot be indexed. Saved SEO fields are retained but not used on the preview.':page.key==='cv'?'The CV remains noindex for privacy.':'Global noindex is enabled.'} Editing SEO fields will not enable indexing.</div>}
    <div className="grid items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]"><Card className="p-2"><nav aria-label="Website pages" className="space-y-1">{seoPages.map(p=><Link key={p.key} aria-current={p.key===page.key?'page':undefined} href={`/admin/seo?page=${p.key}`} className={`block rounded-md px-3 py-2 text-sm ${p.key===page.key?'bg-[#e8e8e8] font-semibold':'hover:bg-[#f6f6f7]'}`}><span className="block">{p.label}</span><span className="block text-xs font-normal text-[#616161]">{p.path}</span></Link>)}</nav></Card>
    <SaveForm key={page.key} id="page-seo-form" action={savePageSeo}><input type="hidden" name="page" value={page.key}/><SearchListing initialTitle={seo.seoTitle} initialDescription={seo.seoDescription} initialOgImage={seo.ogImage??''} fallbackTitle={page.title} fallbackDescription={page.description} siteName={site.name} siteUrl={SITE_URL} path={page.path}/><TagsInput initialTags={tagText(values.tags)}/>{page.key!=='cv'&&page.key!=='faq'&&<Card className="p-5"><h2 className="mb-2 font-semibold">Search indexing</h2><label className="block text-sm" htmlFor="index-choice">Indexing preference</label><select id="index-choice" name="indexChoice" className="mt-2 w-full rounded-md border border-[#cccccc] bg-white p-2 text-sm" defaultValue={values.noindex===true?'noindex':'index'}><option value="index">Allow search engines to index this page</option><option value="noindex">Keep this page out of search results (noindex)</option></select><p className="mt-2 text-xs text-[#616161]">This changes metadata and discovery files, not public access. Detail pages have separate indexing policies. Global noindex takes precedence. Search engines may take time to update.</p></Card>}<div className="flex justify-end"><RecordSaveButtons another={false}/></div></SaveForm></div>
    <Card className="mt-5 p-5"><h2 className="mb-2 text-sm font-semibold">Individual records</h2><div className="flex flex-wrap gap-2">{[['courses','Courses'],['posts','Blog posts'],['activities','Activities'],['work','Case studies'],['services','Services']].map(([key,label])=><Link key={key} href={`/admin/content/${key}`} className={btnLight}>{label}</Link>)}</div></Card>
  </>;
}
