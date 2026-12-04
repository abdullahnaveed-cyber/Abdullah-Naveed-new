import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { NOINDEX } from '@/data/site';
import { getCrawlerPolicy } from '@/lib/crawler-settings';
import { crawlerOptions } from '@/lib/crawler-policy';
import { getSettings } from '@/lib/settings';
import { getProfile } from '@/lib/profile-data';
import { getFaqs, getServicePages } from '@/lib/content';
import { getPage } from '@/lib/pages';
import { getHomeLayout } from '@/lib/home-layout';
import { getIntegrationOptions } from '@/lib/integrations';
import { enabled } from '@/lib/integration-config';
import { Card, PageHeader, Notice, Stat, btnLight } from '@/components/admin/ui';
import { SaveForm, RecordSaveButtons } from '@/components/admin/SaveForm';
import { saveCrawlerPolicy } from './actions';
export const dynamic = 'force-dynamic';
export default async function OptimizationPage({searchParams}:{searchParams:Promise<{saved?:string}>}) {
  await requireAdmin();
  const query=await searchParams;
  let policy; try { policy=await getCrawlerPolicy(true); } catch { return <><PageHeader title="Search & AI optimization"/><Notice kind="error">Crawler settings could not be loaded. Check Firebase before editing.</Notice></>; }
  const [cfg,profile,services,home,consulting,training,layout,aboutPage,consultingPage,trainingPage,contactPage,integrations] = await Promise.all([getSettings(),getProfile(),getServicePages(),getFaqs('home'),getFaqs('consulting'),getFaqs('training'),getHomeLayout(),getPage('about'),getPage('consulting'),getPage('training'),getPage('contact'),getIntegrationOptions()]);
  const visibleHome=layout.some(s=>s.key==='faq'&&s.visible)?home:[];
  const visibleConsulting=consultingPage?.visible===false?[]:consulting;
  const visibleTraining=trainingPage?.visible===false?[]:training;
  const count = new Set([...visibleHome,...visibleConsulting,...visibleTraining].filter(f=>f.q.trim()&&f.a.trim()).map(f=>f.q.trim().toLowerCase())).size;
  const address=contactPage?.visible!==false&&enabled(integrations,'maps')?cfg.contactMapAddress.trim():'';
  const tasks=[{title:'Professional identity',detail:cfg.heroName.trim()?'Name saved in site settings':'Add your public name',href:'/admin/settings',link:'Site settings'},{title:'Expertise and evidence',detail:aboutPage?.visible===false?'About page hidden':`${profile.expertise.length} expertise records · ${profile.certifications.length} certification records`,href:'/admin/content/expertise',link:'Manage expertise'},{title:'Public questions and answers',detail:`${count} distinct questions selected for visible pages. Private FAQ library excluded.`,href:'/admin/content/faqs',link:'Manage FAQs'},{title:'Local SEO',detail:address?'Public office address configured':'No public office address configured. Do not enter a private address.',href:'/admin/settings',link:'Contact settings'},{title:'Service content',detail:`${services.filter(s=>!s.noindex).length} published, index-eligible service pages`,href:'/admin/content/services',link:'Manage services'}];
  return <><PageHeader title="Search & AI optimization" actions={<><Link className={btnLight} href="/admin/seo/search-console">Search Console</Link><Link className={btnLight} href="/admin/seo">Search listings</Link><Link className={btnLight} href="/admin/seo/audit">SEO audit</Link><Link className={btnLight} href="/admin/seo/redirects">URL redirects</Link><Link className={btnLight} href="/admin/seo/discovery">Entity & IndexNow</Link><Link className={btnLight} href="/admin/seo/geo">GEO content</Link></>}/>
    <p className="mb-5 text-sm text-[#616161]">Manage crawler preferences and review the public content used for search and AI discovery. These checks are not rankings or AI visibility measurements.</p>
    {query.saved==='1'&&<Notice kind="success">Crawler preferences saved.</Notice>}
    {NOINDEX&&<Notice kind="error">Global noindex is active. Crawler preferences cannot override it.</Notice>}
    <div className="mb-5 grid gap-3 sm:grid-cols-3"><Stat label="Public FAQ selections (unique)" value={count}/><Stat label="Index-eligible service pages" value={services.filter(s=>!s.noindex).length}/><Stat label="Crawler controls" value={crawlerOptions.length}/></div>
    <Card className="mb-5 p-5"><h2 className="mb-3 font-semibold">GEO · AIO · AEO · Local SEO readiness</h2><p className="mb-3 text-xs text-[#616161]">Only saved records are used. A zero count may also indicate an unavailable content reader.</p>{tasks.map(t=><div key={t.title} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ebebeb] py-4"><div className="min-w-0"><h3 className="text-sm font-semibold">{t.title}</h3><p className="break-words text-sm text-[#616161]">{t.detail}</p></div><Link className={btnLight} href={t.href}>{t.link}</Link></div>)}</Card>
    <SaveForm id="crawler-policy" action={saveCrawlerPolicy}><Card className="p-5"><h2 className="font-semibold">AI crawler manager</h2><p className="my-3 text-sm text-[#616161]">Search discovery and model training are separate choices. Googlebot and Bingbot retain normal search access. Google-Extended is a separate product-use token, not a Google Search indexing switch. Robots directives do not replace authentication.</p>{crawlerOptions.map(o=><label key={o.key} className="flex cursor-pointer items-center justify-between gap-3 border-t border-[#ebebeb] py-4"><span><span className="block text-sm font-semibold">{o.label}</span><span className="text-xs text-[#616161]">{o.kind} · {o.agent}</span></span><span className="flex items-center gap-2 text-sm"><input type="checkbox" name={o.key} defaultChecked={policy[o.key]}/> Allow</span></label>)}<div className="flex flex-wrap items-center justify-between gap-3"><a href="/robots.txt" target="_blank" rel="noreferrer" className={btnLight}>View robots.txt</a><RecordSaveButtons another={false}/></div></Card></SaveForm>
    <Card className="mt-5 p-5"><h2 className="font-semibold">Public discovery files</h2><p className="my-2 text-sm text-[#616161]">The sitemap lists discoverable pages. llms.txt is an optional public content index, not a guaranteed AI ranking signal.</p><div className="flex flex-wrap gap-2"><a className={btnLight} href="/sitemap.xml" target="_blank" rel="noreferrer">XML sitemap</a><a className={btnLight} href="/llms.txt" target="_blank" rel="noreferrer">llms.txt</a></div></Card>
  </>;
}
