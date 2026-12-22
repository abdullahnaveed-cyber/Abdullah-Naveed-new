import Link from 'next/link';
import { ArrowUpRight } from '@/components/icons/FilledIcons';
import { safeCardImage } from '@/lib/home-content';
import type { StudentProject } from '@/lib/student-portfolio-policy';

export function StudentProjectImage({project,logo,detail=false}:{project:StudentProject;logo?:string;detail?:boolean}) {
  const mark=safeCardImage(logo);
  return <div className={`site-card-media relative overflow-hidden rounded-xl bg-page ${detail?'':'aspect-[4/3]'}`}>
    <img src={`/api/student-portfolio/${encodeURIComponent(project.id)}/image`} alt={`${project.title} by ${project.student}`} loading={detail?'eager':'lazy'} decoding="async" className={detail?'mx-auto block max-h-[70dvh] w-full object-contain':'block h-full w-full object-contain'} />
    {project.branding&&<div className="pointer-events-none absolute bottom-2 right-2 flex max-w-[75%] items-center gap-2 rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-[#242424] shadow-sm sm:text-xs">{mark&&<img decoding="async" loading="lazy" src={mark} alt="" className="h-5 max-w-[72px] object-contain"/>}<span>Training showcase</span></div>}
  </div>;
}
export function StudentProjectCards({projects,logo}:{projects:StudentProject[];logo?:string}) {
  return <ul className="site-card-grid grid sm:grid-cols-2 lg:grid-cols-3">{projects.map(p=><li key={p.id} data-public-card="student-project" className="flex min-w-0 flex-col rounded-panel bg-card">
    <Link href={`/student-portfolio/${encodeURIComponent(p.id)}`} aria-label={`View ${p.title} by ${p.student}`} className="block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"><StudentProjectImage project={p} logo={logo}/></Link>
    <div className="mt-4 flex flex-wrap items-center gap-2"><span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark">{p.course}</span>{p.featured&&<span className="text-xs text-muted">Featured project</span>}</div>
    <h3 className="site-card-heading mt-3 break-words text-xl font-semibold tracking-tight">{p.title}</h3><p className="mt-1 text-sm font-medium text-muted">Created by {p.student}</p><p className="site-card-copy mt-3 line-clamp-3 break-words text-sm leading-relaxed text-muted">{p.summary}</p>
    <Link className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-brand-dark hover:underline" href={`/student-portfolio/${encodeURIComponent(p.id)}`}>Explore project <ArrowUpRight size={16}/></Link>
  </li>)}</ul>;
}
export function TrainingStudentShowcase({projects,logo}:{projects:StudentProject[];logo?:string}) {
  if(!projects.length)return null;
  return <section id="student-portfolio" aria-labelledby="student-portfolio-heading" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-12 md:px-8 md:py-16">
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-brand-dark">Learning in action</p><h2 id="student-portfolio-heading" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">Student portfolio showcase</h2><p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">Explore practical projects created by students during their learning journey.</p></div><Link href="/student-portfolio" className="inline-flex items-center gap-2 rounded-full border border-current/20 px-5 py-3 text-sm font-semibold hover:bg-brand/10">View all student projects <ArrowUpRight size={17}/></Link></header>
    <StudentProjectCards projects={projects.slice(0,3)} logo={logo}/>
  </section>;
}
