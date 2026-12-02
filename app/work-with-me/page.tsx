import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, Search, Star, UserRound } from "@/components/icons/FilledIcons";
import { NOINDEX } from "@/data/site";
import { buildMetadata } from "@/lib/seo";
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
const description = "Hire Abdullah Naveed for brand, marketing and e-commerce projects, with the team at ASWA Digital.";
const contact = "/contact?topic=start-a-project";
const archive = (category = "", q = "") => {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  return `/work-with-me${params.size ? `?${params}` : ""}#work`;
};
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const metadata = buildMetadata({ title: "Work With Me", description, path: "/work-with-me" });
  const query = await searchParams;
  return query.q || query.category ? { ...metadata, robots: { index: false, follow: !NOINDEX } } : metadata;
}
const steps = [
  { title: "Share your brief", text: "Tell me about your brand, priorities and the outcomes you want.", icon: "Project brief" },
  { title: "Define the scope", text: "Discuss the deliverables, timeline and approach before getting started.", icon: "Strategy" },
  { title: "Create & deliver", text: "Move from the agreed direction into execution and review the work together.", icon: "Project delivery" },
];
export default async function WorkWithMePage({ searchParams }: Props) {
  const [work, serviceRecords, cfg, page, feedback, query] = await Promise.all([
    getWork(), getServices("workWithMe"), getSettings(), getPage("work-with-me"), getAudienceTestimonials(), searchParams,
  ]);
  if (page?.visible === false) notFound();
  const services = serviceRecords.filter(item => item.title.trim());
  const projects = work.filter(w => w.title.trim());
  const categories = [...new Set(projects.map(w => w.category?.trim() || "").filter(Boolean))].sort();
  const category = typeof query.category === "string" && categories.includes(query.category) ? query.category : "";
  const q = typeof query.q === "string" ? query.q.trim().slice(0,150) : "";
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = projects.filter(w => (!category || w.category?.trim() === category) && terms.every(term => [w.title,w.client,w.category,w.summary].join(" ").toLowerCase().includes(term)));
  const spotlight = projects.find(w => w.image && workPath(w.id)) || projects.find(w => workPath(w.id));
  const reviews = feedback.client.slice(0,3);
  const chapters = [{id:"services",label:"Services",show:services.length>0},{id:"work",label:"Case studies",show:true},{id:"process",label:"Project process",show:true},{id:"client-feedback",label:"Client feedback",show:reviews.length>0}].filter(c=>c.show);
  return <div className={s.page}>
    <JsonLd data={breadcrumb([["Home","/"],["Work with me","/work-with-me"]])} />
    <section className={`${s.container} ${s.hero}`} aria-labelledby="work-heading">
      <nav className={s.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Work with me</span></nav>
      <div className={s.heroGrid}>
        <div>
          <EditableSection id="work" label="Work With Me page: heading and introduction"><p className={s.eyebrow}>Creative direction · Digital execution</p><h1 id="work-heading">{cfg.workTitle || "Hire me or my agency"}</h1>{cfg.workIntro && <p className={s.intro}>{cfg.workIntro}</p>}</EditableSection>
          <div className={s.actions}><Link className={s.primary} href={contact} data-cta="work-hero">Start a project <ArrowUpRight size={18} aria-hidden="true" /></Link><a className={s.secondary} href="#work">Explore my work <ArrowDown size={17} aria-hidden="true" /></a></div>
          <dl className={s.stats}><div><dt>Portfolio projects</dt><dd>{projects.length}</dd></div><div><dt>Service areas</dt><dd>{services.length}</dd></div></dl>
        </div>
        {spotlight ? <article className={s.spotlight}><Link className={s.spotlightMedia} href={workPath(spotlight.id)!} aria-label={`View ${spotlight.title}`}><ProjectVisual project={spotlight} eager /></Link><div className={s.spotlightCopy}><p className={s.lightLabel}>Portfolio spotlight</p><p className={s.spotlightMeta}>{[spotlight.category,spotlight.client].filter(Boolean).join(" · ")}</p><h2>{spotlight.title}</h2><Link className={s.lightLink} href={workPath(spotlight.id)!}>View case study <ArrowUpRight size={18} aria-hidden="true" /></Link></div></article> : <aside className={`${s.spotlight} ${s.heroPanel}`}><span className={s.icon}><SmartIcon title="Creative projects" size={32}/></span><p className={s.lightLabel}>From concept to execution</p><p className={s.panelTitle}>Good work begins with a clear brief.</p><p>Let's discuss what your business needs and decide how to move forward.</p><Link href={contact} className={s.lightLink}>Tell me about your project <ArrowUpRight size={18} aria-hidden="true" /></Link></aside>}
      </div>
      <nav aria-label="On this page" className={s.chapters}>{chapters.map(c=><a href={`#${c.id}`} key={c.id}>{c.label}<ArrowDown size={13} aria-hidden="true" /></a>)}</nav>
    </section>
    {services.length>0 && <section id="services" className={`${s.container} ${s.section}`} aria-labelledby="services-heading"><header className={s.sectionHead}><div><p className={s.eyebrow}>Capabilities</p><h2 id="services-heading">What I can help with</h2></div><p>Explore the services available for your next project.</p></header><ul className={s.grid}>{services.map((item,i)=><li className={s.service} key={`${item.title}-${i}`}><div className={s.serviceTop}><span className={s.icon}><SmartIcon title={item.title} secondary={item.text} fields={item} legacyUrl={item.icon} size={26}/></span><span>{String(i+1).padStart(2,"0")}</span></div><h3>{item.title}</h3>{item.text && <p>{item.text}</p>}</li>)}</ul></section>}
    <section id="work" className={s.archive} aria-labelledby="portfolio-heading"><div className={`${s.container} ${s.section}`}><header className={s.sectionHead}><div><p className={s.eyebrow}>Portfolio</p><h2 id="portfolio-heading">Selected Work &amp; Case Studies</h2></div><p>Explore the projects, creative direction and work behind the outcomes.</p></header>
      {projects.length>0 && <><div className={s.toolbar}><nav className={s.filters} aria-label="Project categories">{["",...categories].map(c=><Link key={c||"all"} href={archive(c,q)} className={s.pill} aria-current={c===category?"page":undefined}>{c||"All projects"}</Link>)}</nav><form action="/work-with-me#work" method="get" className={s.searchForm}>{category&&<input type="hidden" name="category" value={category}/>}<label className={s.searchBox}><Search size={18} aria-hidden="true"/><span className={s.srOnly}>Search projects</span><input type="search" name="q" defaultValue={q} placeholder="Search projects…" maxLength={150}/></label><button className={s.primary} type="submit">Search</button></form></div><div className={s.resultLine}><p>{filtered.length} {filtered.length===1?"project":"projects"}{q?` matching “${q}”`:""}</p>{(q||category)&&<Link href={archive()}>Clear filters</Link>}</div></>}
      {filtered.length>0 ? <ul className={s.grid}>{filtered.map((w,i)=><WorkProjectCard project={w} key={w.id||`${w.title}-${i}`}/>)}</ul> : <div className={s.empty}><Search size={28} aria-hidden="true"/><h3>{projects.length?"No matching projects":"Selected projects are coming soon"}</h3><p>{projects.length?"Try another search or category.":"Get in touch to discuss the kind of work you have in mind."}</p><Link className={s.secondary} href={projects.length?archive():contact}>{projects.length?"Show all projects":"Start a project"}</Link></div>}
    </div></section>
    <section id="process" className={`${s.container} ${s.section}`} aria-labelledby="process-heading"><header className={s.sectionHead}><div><p className={s.eyebrow}>Working together</p><h2 id="process-heading">From brief to delivery</h2></div><p>A clear starting point for your next collaboration.</p></header><ol className={s.grid}>{steps.map((step,i)=><li className={s.step} key={step.title}><div className={s.serviceTop}><span className={s.stepNumber}>{String(i+1).padStart(2,"0")}</span><span className={s.icon}><SmartIcon title={step.icon} context="method" size={26}/></span></div><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol></section>
    <section className={`${s.container} ${s.section}`} aria-labelledby="fit-heading"><div className={s.fit}><div><p className={s.eyebrow}>The right kind of support</p><h2 id="fit-heading">Need direction before execution?</h2><p>If you're still defining your strategy, start with consulting. If you have a project ready to discuss, share your brief.</p></div><div className={s.actions}><Link href="/consulting" className={s.secondary}>Explore consulting <ArrowRight size={16} aria-hidden="true"/></Link><Link href={contact} className={s.primary}>Start a project <ArrowUpRight size={16} aria-hidden="true"/></Link></div></div></section>
    {reviews.length>0&&<section id="client-feedback" className={s.archive} aria-labelledby="feedback-heading"><div className={`${s.container} ${s.section}`}><header className={s.sectionHead}><div><p className={s.eyebrow}>Client feedback</p><h2 id="feedback-heading">What clients say</h2></div></header><ul className={s.grid}>{reviews.map((r,i)=><li className={s.review} key={`${r.name}-${i}`}><div className={s.reviewer}>{r.image?<img src={r.image} alt="" loading="lazy"/>:<span><UserRound size={22} aria-hidden="true"/></span>}<div><h3>{r.name}</h3>{r.role&&<p>{r.role}</p>}</div></div><blockquote>{r.quote}</blockquote>{r.rating&&<span className={s.stars} role="img" aria-label={`${r.rating} out of 5 stars`}>{[1,2,3,4,5].map(n=><Star key={n} size={16} fill={n<=r.rating!?"currentColor":"none"} aria-hidden="true"/>)}</span>}{r.videoUrl&&<a href={r.videoUrl} target="_blank" rel="noopener noreferrer" className={s.textLink}>Watch testimonial <ArrowUpRight size={16} aria-hidden="true"/></a>}</li>)}</ul></div></section>}
    <section className={`${s.container} ${s.section}`} aria-labelledby="project-cta"><div className={s.cta}><div><p className={s.lightLabel}>Let's collaborate</p><h2 id="project-cta">Have a project in mind?</h2><p>Send a short brief and I'll get back to you with the next steps.</p></div><Link className={s.primary} href={contact} data-cta="work-band">Start a project <ArrowUpRight size={18} aria-hidden="true"/></Link></div></section>
  </div>;
}
