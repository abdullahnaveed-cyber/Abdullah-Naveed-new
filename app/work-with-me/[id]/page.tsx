import { SiteText } from "@/components/edit/SiteText";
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
import { decodeRich } from "@/lib/rich-content";
import { RichBody } from "@/components/content/RichBody";
import { PortfolioImage } from "@/components/media/PortfolioImage";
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
  return buildMetadata({title:w.client&&w.client!==w.title?`${w.title} — ${w.client}`:w.title,description:/^[-\u2013\u2014.]+$/.test(w.summary.trim())?undefined:w.summary,seo:w,path:`/work-with-me/${id}`});
}
export default async function CaseStudyPage({params}:Props){
  const {id}=await params;const w=await load(id);const all=await getWork();
  const rich=decodeRich(w.richBody);
  const sections=[{title:"Challenge", copyKey:"copy_work_detail_template_challenge" as const,text:w.challenge},{title:"Strategy", copyKey:"copy_work_detail_template_strategy" as const,text:w.strategy},{title:"Execution", copyKey:"copy_work_detail_template_execution" as const,text:w.execution},{title:"Results", copyKey:"copy_work_detail_template_results" as const,text:w.results}].filter(x=>x.text?.trim());
  const facts=[{label:"Client", copyKey:"copy_work_detail_template_client" as const,value:w.client},{label:"Category", copyKey:"copy_work_detail_template_category" as const,value:w.category}].filter(x=>x.value?.trim());
  const image=safeCardImage(w.image), external=safeLink(w.href);
  const related=all.filter(x=>x.id!==id&&x.title.trim()&&workPath(x.id)).sort((a,b)=>Number(!!w.category&&b.category===w.category)-Number(!!w.category&&a.category===w.category)).slice(0,3);
  return <div className={s.page}><JsonLd data={breadcrumb([["Home","/"],["Selected Work","/work-with-me"],[w.title,`/work-with-me/${id}`]])}/>
    <article className={`${s.container} ${s.hero}`}>
      <Link className={s.textLink} href="/work-with-me#work"><ArrowLeft size={17} aria-hidden="true"/> {" "}<SiteText name="copy_work_detail_template_all_projects" /></Link>
      <header className={`${s.detailHero} ${image?s.hasImage:""}`}><div><p className={s.eyebrow}><SiteText name="copy_work_detail_template_case_study" />{w.category?` · ${w.category}`:""}</p><h1>{w.title}</h1>{w.summary&&!/^[-\u2013\u2014.]+$/.test(w.summary.trim())&&<p className={s.intro}>{w.summary}</p>}{facts.length>0&&<dl className={s.facts}>{facts.map(f=><div key={f.label}><dt><SiteText name={f.copyKey}/></dt><dd>{f.value}</dd></div>)}</dl>}{external&&<a className={s.primary} href={external} target="_blank" rel="noopener noreferrer"><SiteText name="copy_work_detail_template_visit_project" />{" "}<ArrowUpRight size={18} aria-hidden="true"/></a>}</div>{image&&<figure className={s.detailImage}><PortfolioImage src={image} alt={w.title} loading="eager"/></figure>}</header>
      {rich!==null?<div className="mx-auto mt-10 max-w-4xl"><RichBody blocks={rich}/></div>:sections.length>0&&<div className={s.detailGrid}><aside><nav className={s.detailNav} aria-label="Case study sections"><h2><SiteText name="copy_work_detail_template_in_this_case_study" /></h2>{sections.map(x=><a key={x.title} href={`#${x.title.toLowerCase()}`}><SiteText name={x.copyKey}/><ArrowRight size={15} aria-hidden="true"/></a>)}</nav></aside><div className={s.detailBody}>{sections.map((x,i)=><section className={s.detailBlock} id={x.title.toLowerCase()} key={x.title}><p className={s.eyebrow}><SiteText name="copy_work_detail_template_chapter" />{" "}{String(i+1).padStart(2,"0")}</p><h2><SiteText name={x.copyKey}/></h2><p className={s.longText}>{x.text}</p></section>)}</div></div>}
    </article>
    {related.length>0&&<section className={`${s.container} ${s.section}`} aria-labelledby="related-heading"><header className={s.sectionHead}><div><p className={s.eyebrow}><SiteText name="copy_work_related_more_from_the_portfolio" /></p><h2 id="related-heading"><SiteText name="copy_work_related_explore_other_projects" /></h2></div><Link className={s.secondary} href="/work-with-me#work"><SiteText name="copy_work_related_all_projects" />{" "}<ArrowUpRight size={16}/></Link></header><ul className={s.grid}>{related.map(x=><WorkProjectCard key={x.id} project={x}/>)}</ul></section>}
    <section className={`${s.container} ${s.section}`} aria-labelledby="case-cta"><div className={s.cta}><div><p className={s.lightLabel}><SiteText name="copy_work_case_cta_let_s_collaborate" /></p><h2 id="case-cta"><SiteText name="copy_work_case_cta_have_a_project_in_mind" /></h2><p><SiteText name="copy_work_case_cta_send_a_short_brief_and_i_ll_get_back_to_you" /></p></div><Link href="/contact?topic=start-a-project" className={s.primary} data-cta="case-study-cta"><SiteText name="copy_work_case_cta_start_a_project" />{" "}<ArrowUpRight size={18}/></Link></div></section>
  </div>;
}
