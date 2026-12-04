import { PublicGeoSection } from "@/components/seo/PublicGeoSection";
import TestimonialVideo from "@/components/sections/TestimonialVideo";
import { SiteText } from "@/components/edit/SiteText";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, Search, Star, UserRound } from "@/components/icons/FilledIcons";
import { NOINDEX } from "@/data/site";
import { buildPageMetadata } from "@/lib/page-seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { EditableSection } from "@/components/EditableSection";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { getServices, getWork, getAudienceTestimonials } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { WorkProjectCard, ProjectVisual } from "./ProjectCard";
import { workPath } from "@/lib/home-content";
import s from "./work.module.css";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<{ category?: string | string[]; q?: string | string[] }> };
const description = "Explore services and project enquiries.";
const contact = "/contact?topic=start-a-project";
const archive = (category = "", q = "") => {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  return `/work-with-me${params.size ? `?${params}` : ""}#work`;
};
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const metadata = await buildPageMetadata("work-with-me", { description });
  const query = await searchParams;
  return query.q || query.category ? { ...metadata, robots: { index: false, follow: !NOINDEX } } : metadata;
}

export default async function WorkWithMePage({ searchParams }: Props) {
  const [work, serviceRecords, cfg, page, feedback, query] = await Promise.all([
    getWork(), getServices("workWithMe"), getSettings(), getPage("work-with-me"), getAudienceTestimonials(), searchParams,
  ]);
  if (page?.visible === false) notFound();
  const steps = [
  { title: cfg.copy_work_steps_share_your_brief, text: cfg.copy_work_steps_tell_me_about_your_brand_priorities_and_the_outcomes_y, icon: "Project brief" },
  { title: cfg.copy_work_steps_define_the_scope, text: cfg.copy_work_steps_discuss_the_deliverables_timeline_and_approach_before_, icon: "Strategy" },
  { title: cfg.copy_work_steps_create_deliver, text: cfg.copy_work_steps_move_from_the_agreed_direction_into_execution_and_revi, icon: "Project delivery" },
];
  const services = serviceRecords.filter(item => item.title.trim());
  const projects = work.filter(w => w.title.trim());
  const categories = [...new Set(projects.map(w => w.category?.trim() || "").filter(Boolean))].sort();
  const category = typeof query.category === "string" && categories.includes(query.category) ? query.category : "";
  const q = typeof query.q === "string" ? query.q.trim().slice(0,150) : "";
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = projects.filter(w => (!category || w.category?.trim() === category) && terms.every(term => [w.title,w.client,w.category,w.summary].join(" ").toLowerCase().includes(term)));
  const spotlight = projects.find(w => w.image && workPath(w.id)) || projects.find(w => workPath(w.id));
  const reviews = feedback.client.slice(0,3);
  const chapters = [{id:"services",label:cfg.copy_work_chapters_services,show:services.length>0},{id:"work",label:cfg.copy_work_chapters_case_studies,show:true},{id:"process",label:cfg.copy_work_chapters_project_process,show:true},{id:"client-feedback",label:cfg.copy_work_chapters_client_feedback,show:reviews.length>0}].filter(c=>c.show);
  return <div className={s.page}>
    <JsonLd data={breadcrumb([["Home","/"],["Work with me","/work-with-me"]])} />
    <section className={`${s.container} ${s.hero} mx-auto max-w-7xl px-5 md:px-8 site-page-hero`} aria-labelledby="work-heading">
      <nav className={`${s.breadcrumb} site-page-hero-breadcrumb`} aria-label="Breadcrumb"><Link href="/"><SiteText name="copy_work_work_home" /></Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_work_work_work_with_me" /></span></nav>
      <div className={`${s.heroGrid} site-page-hero-grid`}>
        <div>
          <EditableSection id="work" label="Work With Me page: heading and introduction"><p className={`${s.eyebrow} site-page-hero-eyebrow`}><SiteText name="copy_work_work_creative_direction_digital_execution" /></p><h1 id="work-heading">{cfg.workTitle || "Hire me or my agency"}</h1>{cfg.workIntro && <p className={`${s.intro} site-page-hero-intro`}>{cfg.workIntro}</p>}</EditableSection>
          <div className={`${s.actions} site-page-hero-actions`}><Link className={s.primary} href={contact} data-cta="work-hero"><SiteText name="copy_work_work_start_a_project" />{" "}<ArrowUpRight size={18} aria-hidden="true" /></Link><a className={s.secondary} href="#work"><SiteText name="copy_work_work_explore_my_work" />{" "}<ArrowDown size={17} aria-hidden="true" /></a></div>
          <dl className={s.stats}><div><dt><SiteText name="copy_work_work_portfolio_projects" /></dt><dd>{projects.length}</dd></div><div><dt><SiteText name="copy_work_work_service_areas" /></dt><dd>{services.length}</dd></div></dl>
        </div>
        {spotlight ? <article className={`${s.spotlight} site-page-hero-panel site-page-hero-media`}><Link className={s.spotlightMedia} href={workPath(spotlight.id)!} aria-label={`View ${spotlight.title}`}><ProjectVisual project={spotlight} eager /></Link><div className={s.spotlightCopy}><p className={s.lightLabel}><SiteText name="copy_work_work_portfolio_spotlight" /></p><p className={s.spotlightMeta}>{[spotlight.category,spotlight.client].filter(Boolean).join(" · ")}</p><h2>{spotlight.title}</h2><Link className={s.lightLink} href={workPath(spotlight.id)!}><SiteText name="copy_work_work_view_case_study" />{" "}<ArrowUpRight size={18} aria-hidden="true" /></Link></div></article> : <aside className={`${s.spotlight} ${s.heroPanel} site-page-hero-panel`}><span className={s.icon}><SmartIcon title="Creative projects" size={32}/></span><p className={s.lightLabel}><SiteText name="copy_work_work_from_concept_to_execution" /></p><p className={s.panelTitle}><SiteText name="copy_work_work_good_work_begins_with_a_clear_brief" /></p><p><SiteText name="copy_work_work_let_s_discuss_what_your_business_needs_and_decide_how_" /></p><Link href={contact} className={s.lightLink}><SiteText name="copy_work_work_tell_me_about_your_project" />{" "}<ArrowUpRight size={18} aria-hidden="true" /></Link></aside>}
      </div>
      <nav aria-label="On this page" className={s.chapters}>{chapters.map(c=><a href={`#${c.id}`} key={c.id}>{c.label}<ArrowDown size={13} aria-hidden="true" /></a>)}</nav>
    </section>
    {services.length>0 && <section id="services" className={`${s.container} ${s.section}`} aria-labelledby="services-heading"><header className={s.sectionHead}><div><p className={s.eyebrow}><SiteText name="copy_work_services_capabilities" /></p><h2 id="services-heading"><SiteText name="copy_work_services_what_i_can_help_with" /></h2></div><p><SiteText name="copy_work_services_explore_the_services_available_for_your_next_project" /></p></header><ul className={s.grid}>{services.map((item,i)=><li className={s.service} key={`${item.title}-${i}`}><div className={s.serviceTop}><span className={s.icon}><SmartIcon title={item.title} secondary={item.text} fields={item} legacyUrl={item.icon} size={26}/></span><span>{String(i+1).padStart(2,"0")}</span></div><h3>{item.title}</h3>{item.text && <p>{item.text}</p>}{item.detailPath && <Link href={item.detailPath} className="mt-4 inline-flex text-sm font-semibold underline underline-offset-4">View service</Link>}</li>)}</ul></section>}
    <section id="work" className={s.archive} aria-labelledby="portfolio-heading"><div className={`${s.container} ${s.section}`}><header className={s.sectionHead}><div><p className={s.eyebrow}><SiteText name="copy_work_work_portfolio" /></p><h2 id="portfolio-heading"><SiteText name="copy_work_work_selected_work_case_studies" /></h2></div><p><SiteText name="copy_work_work_explore_the_projects_creative_direction_and_work_behin" /></p></header>
      {projects.length>0 && <><div className={s.toolbar}><nav className={s.filters} aria-label="Project categories">{["",...categories].map(c=><Link key={c||"all"} href={archive(c,q)} className={s.pill} aria-current={c===category?"page":undefined}>{c||"All projects"}</Link>)}</nav><form action="/work-with-me#work" method="get" className={s.searchForm}>{category&&<input type="hidden" name="category" value={category}/>}<label className={s.searchBox}><Search size={18} aria-hidden="true"/><span className={s.srOnly}><SiteText name="copy_work_work_search_projects" /></span><input type="search" name="q" defaultValue={q} placeholder="Search projects…" maxLength={150}/></label><button className={s.primary} type="submit"><SiteText name="copy_work_work_search" /></button></form></div><div className={s.resultLine}><p>{filtered.length} {filtered.length===1?"project":"projects"}{q?` matching “${q}”`:""}</p>{(q||category)&&<Link href={archive()}><SiteText name="copy_work_work_clear_filters" /></Link>}</div></>}
      {filtered.length>0 ? <ul className={s.grid}>{filtered.map((w,i)=><WorkProjectCard project={w} key={w.id||`${w.title}-${i}`}/>)}</ul> : <div className={s.empty}><Search size={28} aria-hidden="true"/><h3>{projects.length?"No matching projects":"Selected projects are coming soon"}</h3><p>{projects.length?"Try another search or category.":"Get in touch to discuss the kind of work you have in mind."}</p><Link className={s.secondary} href={projects.length?archive():contact}>{projects.length?"Show all projects":"Start a project"}</Link></div>}
    </div></section>
    <section id="process" className={`${s.container} ${s.section}`} aria-labelledby="process-heading"><header className={s.sectionHead}><div><p className={s.eyebrow}><SiteText name="copy_work_process_working_together" /></p><h2 id="process-heading"><SiteText name="copy_work_process_from_brief_to_delivery" /></h2></div><p><SiteText name="copy_work_process_a_clear_starting_point_for_your_next_collaboration" /></p></header><ol className={s.grid}>{steps.map((step,i)=><li className={s.step} key={step.title}><div className={s.serviceTop}><span className={s.stepNumber}>{String(i+1).padStart(2,"0")}</span><span className={s.icon}><SmartIcon title={step.icon} context="method" size={26}/></span></div><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol></section>
    <section className={`${s.container} ${s.section}`} aria-labelledby="fit-heading"><div className={s.fit}><div><p className={s.eyebrow}><SiteText name="copy_work_fit_the_right_kind_of_support" /></p><h2 id="fit-heading"><SiteText name="copy_work_fit_need_direction_before_execution" /></h2><p><SiteText name="copy_work_fit_if_you_re_still_defining_your_strategy_start_with_cons" /></p></div><div className={s.actions}><Link href="/consulting" className={s.secondary}><SiteText name="copy_work_fit_explore_consulting" />{" "}<ArrowRight size={16} aria-hidden="true"/></Link><Link href={contact} className={s.primary}><SiteText name="copy_work_fit_start_a_project" />{" "}<ArrowUpRight size={16} aria-hidden="true"/></Link></div></div></section>
    {reviews.length>0&&<section id="client-feedback" className={s.archive} aria-labelledby="feedback-heading"><div className={`${s.container} ${s.section}`}><header className={s.sectionHead}><div><p className={s.eyebrow}><SiteText name="copy_work_client_feedback_client_feedback" /></p><h2 id="feedback-heading"><SiteText name="copy_work_client_feedback_what_clients_say" /></h2></div></header><ul className={s.grid}>{reviews.map((r,i)=><li className={s.review} key={`${r.name}-${i}`}><div className={s.reviewer}>{r.image?<img src={r.image} alt="" loading="lazy"/>:<span><UserRound size={22} aria-hidden="true"/></span>}<div><h3>{r.name}</h3>{r.role&&<p>{r.role}</p>}</div></div>{r.quote&&<blockquote>{r.quote}</blockquote>}{r.rating&&<span className={s.stars} role="img" aria-label={`${r.rating} out of 5 stars`}>{[1,2,3,4,5].map(n=><Star key={n} size={16} fill={n<=r.rating!?"currentColor":"none"} aria-hidden="true"/>)}</span>}<TestimonialVideo {...r}><SiteText name="copy_work_client_feedback_watch_testimonial" /></TestimonialVideo></li>)}</ul></div></section>}
    <section className={`${s.container} ${s.section}`} aria-labelledby="project-cta"><div className={s.cta}><div><p className={s.lightLabel}><SiteText name="copy_work_project_cta_let_s_collaborate" /></p><h2 id="project-cta"><SiteText name="copy_work_project_cta_have_a_project_in_mind" /></h2><p><SiteText name="copy_work_project_cta_send_a_short_brief_and_i_ll_get_back_to_you_with_the_n" /></p></div><Link className={s.primary} href={contact} data-cta="work-band"><SiteText name="copy_work_project_cta_start_a_project" />{" "}<ArrowUpRight size={18} aria-hidden="true"/></Link></div></section>
  
      <PublicGeoSection pageKey="work-with-me" />
    </div>;
}
