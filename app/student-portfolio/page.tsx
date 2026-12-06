import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getPage} from '@/lib/pages';
import {getSettings} from '@/lib/settings';
import {getPublicStudentProjects} from '@/lib/student-portfolio';
import {buildMetadata} from '@/lib/seo';
import {pageNoindex} from '@/lib/page-seo';
import {StudentProjectCards} from '@/components/student-portfolio/ProjectShowcase';
export const dynamic='force-dynamic';
export async function generateMetadata(){const meta=buildMetadata({title:'Student Portfolio Showcase',description:'Explore practical projects created by students across digital skills and training programmes.',path:'/student-portfolio'});return await pageNoindex('training')?{...meta,robots:{index:false,follow:true}}:meta;}
const perPage=12;
export default async function StudentPortfolioPage({searchParams}:{searchParams:Promise<{course?:string;q?:string;page?:string}>}){
  const [params,training,projects,cfg]=await Promise.all([searchParams,getPage('training'),getPublicStudentProjects(),getSettings()]);if(training?.visible===false)notFound();
  const course=typeof params.course==='string'?params.course.slice(0,120):'',q=typeof params.q==='string'?params.q.slice(0,120).trim():'',needle=q.toLowerCase();
  const courses=[...new Set(projects.map(p=>p.course))].sort();
  const filtered=projects.filter(p=>(!course||p.course===course)&&(!needle||`${p.title} ${p.student} ${p.course} ${p.summary}`.toLowerCase().includes(needle)));
  const pages=Math.max(1,Math.ceil(filtered.length/perPage)),requested=Number(params.page),page=Number.isInteger(requested)?Math.min(pages,Math.max(1,requested)):1;
  const url=(n:number)=>{const s=new URLSearchParams();if(q)s.set('q',q);if(course)s.set('course',course);if(n>1)s.set('page',String(n));return '/student-portfolio'+(s.size?`?${s}`:'');};
  return <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-20"><Link href="/training#student-portfolio" className="text-sm font-medium text-brand-dark hover:underline">← Training &amp; courses</Link><header className="my-8 max-w-3xl"><p className="text-xs font-semibold uppercase tracking-widest text-brand-dark">Student work</p><h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-6xl">Student portfolio showcase</h1><p className="mt-4 text-lg leading-relaxed text-muted">Discover the work students have created as they develop practical digital skills. Each project credits its creator.</p></header>
    <form method="get" className="mb-6 grid gap-3 rounded-panel bg-card p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"><label className="text-sm font-medium">Search projects<input name="q" maxLength={120} defaultValue={q} placeholder="Project or student name" className="mt-1 block w-full rounded-lg border border-current/20 bg-page p-3"/></label><label className="text-sm font-medium">Course<select name="course" defaultValue={course} className="mt-1 block w-full rounded-lg border border-current/20 bg-page p-3"><option value="">All courses</option>{courses.map(c=><option key={c} value={c}>{c}</option>)}</select></label><button className="rounded-lg bg-brand-dark px-5 py-3 text-sm font-semibold text-white">Filter projects</button></form>
    <div className="mb-4 flex items-center justify-between gap-3 text-sm text-muted"><p>{filtered.length} {filtered.length===1?'project':'projects'}</p>{(q||course)&&<Link className="underline" href="/student-portfolio">Clear filters</Link>}</div>
    {filtered.length?<StudentProjectCards projects={filtered.slice((page-1)*perPage,page*perPage)} logo={cfg.logoImage}/>:<div className="rounded-panel bg-card p-10 text-center"><h2 className="text-xl font-semibold">{projects.length?'No matching projects':'Student projects are coming soon'}</h2><p className="mt-2 text-sm text-muted">{projects.length?'Try a different search or course.':'Published student projects will appear here.'}</p></div>}
    {pages>1&&<nav aria-label="Project pages" className="mt-8 flex items-center justify-between gap-3 text-sm">{page>1?<Link href={url(page-1)} className="underline">Previous</Link>:<span/>}<span>Page {page} of {pages}</span>{page<pages?<Link href={url(page+1)} className="underline">Next</Link>:<span/>}</nav>}
  </section>;
}
