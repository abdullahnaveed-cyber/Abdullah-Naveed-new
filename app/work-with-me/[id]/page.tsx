import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ArrowRight } from "@/components/icons/FilledIcons";
import { getWork, getWorkItem } from "@/lib/content";
import { getPage } from "@/lib/pages";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { safeCardImage, safeLink, workPath } from "@/lib/home-content";
import { WorkProjectCard } from "../ProjectCard";
import s from "../work.module.css";

export const dynamic = "force-dynamic";
type Props={params:Promise<{id:string}>};
async function load(id:string){
  if (!workPath(id)) notFound();
  const [page,item]=await Promise.all([getPage("work-with-me"),getWorkItem(id)]);
  if(page?.visible===false||!item) notFound();
  return item;
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {id}=await params;const w=await load(id);
  return buildMetadata({title:w.title,description:w.summary,path:`/work-with-me/${id}`});
}
export default async function CaseStudyPage({params}:Props){
  const {id}=await params;const w=await load(id);const all=await getWork();
  const sections=[{title:"Challenge",text:w.challenge},{title:"Strategy",text:w.strategy},{title:"Execution",text:w.execution},{title:"Results",text:w.results}].filter(x=>x.text?.trim());
  const facts=[{label:"Client",value:w.client},{label:"Category",value:w.category}].filter(x=>x.value?.trim());
  const image=safeCardImage(w.image), external=safeLink(w.href);
  const related=all.filter(x=>x.id!==id&&x.title.trim()&&workPath(x.id)).sort((a,b)=>Number(!!w.category&&b.category===w.category)-Number(!!w.category&&a.category===w.category)).slice(0,3);
  return <div className={s.page}><JsonLd data={breadcrumb([["Home","/"],["Selected Work","/work-with-me"],[w.title,`/work-with-me/${id}`]])}/>
    <article className={`${s.container} ${s.hero}`}>
      <Link className={s.textLink} href="/work-with-me#work"><ArrowLeft size={17} aria-hidden="true"/> All projects</Link>
      <header className={`${s.detailHero} ${image?s.hasImage:""}`}><div><p className={s.eyebrow}>Case study{w.category?` · ${w.category}`:""}</p><h1>{w.title}</h1>{w.summary&&<p className={s.intro}>{w.summary}</p>}{facts.length>0&&<dl className={s.facts}>{facts.map(f=><div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>}{external&&<a className={s.primary} href={external} target="_blank" rel="noopener noreferrer">Visit project <ArrowUpRight size={18} aria-hidden="true"/></a>}</div>{image&&<figure className={s.detailImage}><img src={image} alt={w.title} decoding="async"/></figure>}</header>
      {sections.length>0&&<div className={s.detailGrid}><aside><nav className={s.detailNav} aria-label="Case study sections"><h2>In this case study</h2>{sections.map(x=><a key={x.title} href={`#${x.title.toLowerCase()}`}>{x.title}<ArrowRight size={15} aria-hidden="true"/></a>)}</nav></aside><div className={s.detailBody}>{sections.map((x,i)=><section className={s.detailBlock} id={x.title.toLowerCase()} key={x.title}><p className={s.eyebrow}>Chapter {String(i+1).padStart(2,"0")}</p><h2>{x.title}</h2><p className={s.longText}>{x.text}</p></section>)}</div></div>}
    </article>
    {related.length>0&&<section className={`${s.container} ${s.section}`} aria-labelledby="related-heading"><header className={s.sectionHead}><div><p className={s.eyebrow}>More from the portfolio</p><h2 id="related-heading">Explore other projects</h2></div><Link className={s.secondary} href="/work-with-me#work">All projects <ArrowUpRight size={16} aria-hidden="true"/></Link></header><ul className={s.grid}>{related.map(x=><WorkProjectCard key={x.id} project={x}/>)}</ul></section>}
    <section className={`${s.container} ${s.section}`} aria-labelledby="case-cta"><div className={s.cta}><div><p className={s.lightLabel}>Let's collaborate</p><h2 id="case-cta">Have a project in mind?</h2><p>Send a short brief and I'll get back to you.</p></div><Link href="/contact?topic=start-a-project" className={s.primary} data-cta="case-study-cta">Start a project <ArrowUpRight size={18} aria-hidden="true"/></Link></div></section>
  </div>;
}
