import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getPublicStudentProject} from '@/lib/student-portfolio';
import {getSettings} from '@/lib/settings';
import {buildMetadata} from '@/lib/seo';
import {pageNoindex} from '@/lib/page-seo';
import {StudentProjectImage} from '@/components/student-portfolio/ProjectShowcase';
import {ArrowUpRight} from '@/components/icons/FilledIcons';
export const dynamic='force-dynamic';
type Props={params:Promise<{id:string}>};
export async function generateMetadata({params}:Props){const {id}=await params,p=await getPublicStudentProject(id);if(!p)return {robots:{index:false,follow:false}};const meta=buildMetadata({title:`${p.title} — Student Project`,description:p.summary,path:`/student-portfolio/${id}`});return await pageNoindex('training')?{...meta,robots:{index:false,follow:true}}:meta;}
export default async function StudentProjectPage({params}:Props){const {id}=await params;const [p,cfg]=await Promise.all([getPublicStudentProject(id),getSettings()]);if(!p)notFound();return <article className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-20"><Link href="/student-portfolio" className="text-sm font-medium text-brand-dark hover:underline">← All student projects</Link><header className="my-8 max-w-3xl"><p className="text-xs font-semibold uppercase tracking-widest text-brand-dark">{p.course} · Student project</p><h1 className="mt-3 break-words text-4xl font-semibold tracking-tight md:text-6xl">{p.title}</h1><p className="mt-4 text-lg font-medium">Created by {p.student}</p><p className="mt-3 break-words text-lg leading-relaxed text-muted">{p.summary}</p></header><StudentProjectImage project={p} logo={cfg.logoImage} detail/><div className="mx-auto mt-8 max-w-3xl">{p.description&&<section><h2 className="text-2xl font-semibold">About the project</h2><p className="mt-4 whitespace-pre-wrap break-words leading-relaxed text-muted">{p.description}</p></section>}{p.href&&<a href={p.href} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-dark px-5 py-3 font-semibold text-white">Visit project / portfolio <ArrowUpRight size={18}/></a>}<p className="mt-8 text-sm text-muted">Student-created work, published with permission. All creator credit belongs to {p.student}.</p></div></article>;}
