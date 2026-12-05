import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUpRight, ChevronDown, Quote, Star, UserRound } from "@/components/icons/FilledIcons";
import { PublicGeoSection } from "@/components/seo/PublicGeoSection";
import TestimonialVideo from "@/components/sections/TestimonialVideo";
import { SiteText } from "@/components/edit/SiteText";
import { buildPageMetadata } from "@/lib/page-seo";
import { breadcrumb, faqLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { EditableSection } from "@/components/EditableSection";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { getFaqs, getAudienceTestimonials } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { CONSULTING_ADVISORY_DEFAULTS } from "@/lib/consulting-copy";
import styles from "./consulting.module.css";

type AdvisoryKey = keyof typeof CONSULTING_ADVISORY_DEFAULTS;
const contact = "/contact?topic=consulting";
const container = "mx-auto max-w-7xl px-5 md:px-8";
const number = (i:number)=>String(i+1).padStart(2,"0");
export const revalidate = 60;
export async function generateMetadata(){
  return buildPageMetadata("consulting", {title:"Business & Brand Strategy Consulting",description:"Strategic advisory for business growth, brand positioning, marketing, e-commerce and AI adoption. Explore a decision-focused consulting approach."});
}
export default async function ConsultingPage(){
  // This page is advisory only. The service catalog continues to belong to Work With Me and its own detail routes.
  const [cfg,faqRecords,page,feedback]=await Promise.all([getSettings(),getFaqs("consulting"),getPage("consulting"),getAudienceTestimonials()]);
  if(page?.visible===false)notFound();
  const copy=(key:AdvisoryKey)=>(cfg[key]??CONSULTING_ADVISORY_DEFAULTS[key]).trim();
  const title=cfg.consultingTitle?.trim()&&cfg.consultingTitle.trim()!=="Consulting"?cfg.consultingTitle:copy("copy_consulting_advisory_title")||"Consulting";
  const intro=cfg.consultingIntro?.trim()||copy("copy_consulting_advisory_intro");
  const pair=(title:AdvisoryKey,text:AdvisoryKey)=>({title:copy(title),text:copy(text)});
  const challenges=[pair("copy_consulting_advisory_challenge1_title","copy_consulting_advisory_challenge1_text"),pair("copy_consulting_advisory_challenge2_title","copy_consulting_advisory_challenge2_text"),pair("copy_consulting_advisory_challenge3_title","copy_consulting_advisory_challenge3_text"),pair("copy_consulting_advisory_challenge4_title","copy_consulting_advisory_challenge4_text")].filter(x=>x.title);
  const areas=[pair("copy_consulting_advisory_area1_title","copy_consulting_advisory_area1_text"),pair("copy_consulting_advisory_area2_title","copy_consulting_advisory_area2_text"),pair("copy_consulting_advisory_area3_title","copy_consulting_advisory_area3_text"),pair("copy_consulting_advisory_area4_title","copy_consulting_advisory_area4_text"),pair("copy_consulting_advisory_area5_title","copy_consulting_advisory_area5_text"),pair("copy_consulting_advisory_area6_title","copy_consulting_advisory_area6_text")].filter(x=>x.title);
  const steps=[pair("copy_consulting_advisory_step1_title","copy_consulting_advisory_step1_text"),pair("copy_consulting_advisory_step2_title","copy_consulting_advisory_step2_text"),pair("copy_consulting_advisory_step3_title","copy_consulting_advisory_step3_text")].filter(x=>x.title);
  const outcomes=[pair("copy_consulting_advisory_outcome1_title","copy_consulting_advisory_outcome1_text"),pair("copy_consulting_advisory_outcome2_title","copy_consulting_advisory_outcome2_text"),pair("copy_consulting_advisory_outcome3_title","copy_consulting_advisory_outcome3_text")].filter(x=>x.title);
  const showProblems=challenges.length>0&&!!copy("copy_consulting_advisory_challenges");
  const showAreas=areas.length>0&&!!copy("copy_consulting_advisory_areas");
  const showProcess=steps.length>0&&!!copy("copy_consulting_advisory_process");
  const showOutcomes=outcomes.length>0&&!!copy("copy_consulting_advisory_outcomes");
  const reviews=feedback.client.filter(r=>r.showConsulting===true).slice(0,3);
  const faqs=faqRecords.filter(f=>f.q.trim()&&f.a.trim());
  // Keep legacy #services anchor for bookmarks while changing its content to strategic advisory topics.
  const chapters=[...(showProblems?[{id:"problems",label:copy("copy_consulting_advisory_challenges")}]:[]),...(showAreas?[{id:"services",label:copy("copy_consulting_advisory_areas")}]:[]),...(showProcess?[{id:"process",label:copy("copy_consulting_advisory_process")}]:[]),...(showOutcomes?[{id:"outcomes",label:copy("copy_consulting_advisory_outcomes")}]:[]),...(reviews.length?[{id:"client-feedback",label:cfg.copy_consulting_chapters_client_feedback}]:[]),...(faqs.length?[{id:"faq",label:cfg.copy_consulting_chapters_faqs}]:[])].filter(c=>c.label?.trim());
  const BookCall=({id,dark=false}:{id:string;dark?:boolean})=><Link href={`${contact}#book`} data-cta={id} className={`${styles.button} ${dark?styles.darkButton:styles.primary}`}>{copy("copy_consulting_advisory_cta")||"Book Free Call"}<ArrowUpRight size={18} aria-hidden="true"/></Link>;
  return <div className={styles.page}>
    {faqs.length>0&&<JsonLd data={faqLd(faqs)}/>}
    <JsonLd data={breadcrumb([["Home","/"],["Consulting","/consulting"]])}/>
    <section className={`${container} ${styles.hero}`} aria-labelledby="consulting-heading">
      <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/"><SiteText name="copy_consulting_consulting_home"/></Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_consulting_consulting_consulting"/></span></nav>
      <div className={styles.heroGrid}>
        <div className={styles.heroCopy}>
          <EditableSection id="consulting" label="Consulting page: heading and introduction">
            {copy("copy_consulting_advisory_eyebrow")&&<p className={styles.eyebrow}>{copy("copy_consulting_advisory_eyebrow")}</p>}
            <h1 id="consulting-heading">{title}</h1>{intro&&<p className={styles.intro}>{intro}</p>}
          </EditableSection>
          <div className={styles.actions}><BookCall id="consulting-hero"/>{showAreas&&copy("copy_consulting_advisory_explore")&&<Link href="#services" className={styles.secondary}>{copy("copy_consulting_advisory_explore")}<ArrowDown size={16} aria-hidden="true"/></Link>}</div>
          {copy("copy_consulting_advisory_note")&&<p className={styles.heroNote}>{copy("copy_consulting_advisory_note")}</p>}
        </div>
        <aside className={styles.roadmap} aria-label="Consulting framework">
          <div className={styles.roadmapTop}><span>{copy("copy_consulting_advisory_panel_label")}</span><ArrowUpRight size={24} aria-hidden="true"/></div>
          <div className={styles.frameworkArt} aria-hidden="true"><svg viewBox="0 0 320 160" fill="none" focusable="false"><g stroke="currentColor" opacity=".18"><path d="M0 120H320M0 80H320M0 40H320M40 0V160M80 0V160M120 0V160M160 0V160M200 0V160M240 0V160M280 0V160"/><circle cx="160" cy="80" r="62"/><circle cx="160" cy="80" r="37"/></g><path d="M34 121L104 91 153 105 226 43 288 31" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><g fill="currentColor"><circle cx="34" cy="121" r="4"/><circle cx="104" cy="91" r="4"/><circle cx="153" cy="105" r="4"/><circle cx="226" cy="43" r="4"/><circle cx="288" cy="31" r="4"/></g><path d="M274 24L290 30 283 45" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
          {copy("copy_consulting_advisory_panel_title")&&<p className={styles.roadmapTitle}>{copy("copy_consulting_advisory_panel_title")}</p>}
          <div className={styles.roadmapFoot}><span>{copy("copy_consulting_advisory_panel_note")}</span>{showProcess&&copy("copy_consulting_advisory_process_link")&&<Link href="#process">{copy("copy_consulting_advisory_process_link")}<ArrowDown size={14} aria-hidden="true"/></Link>}</div>
        </aside>
      </div>
      {chapters.length>0&&<nav aria-label="On this page" className={styles.chapters}>{chapters.map(c=><Link key={c.id} href={`#${c.id}`}>{c.label}<ArrowUpRight size={13} aria-hidden="true"/></Link>)}</nav>}
    </section>
    {showProblems&&<section id="problems" className={styles.band} aria-labelledby="consulting-problems"><div className={`${container} ${styles.split}`}><div className={styles.splitIntro}><h2 id="consulting-problems">{copy("copy_consulting_advisory_challenges")}</h2><p>{copy("copy_consulting_advisory_challenges_intro")}</p></div><ul className={styles.problemList}>{challenges.map((p,i)=><li key={i}><span className={styles.icon}><SmartIcon title={p.title} secondary={p.text} context="problem" size={24}/></span><div><h3>{p.title}</h3>{p.text&&<p>{p.text}</p>}</div></li>)}</ul></div></section>}
    {showAreas&&<section id="services" className={`${container} ${styles.section}`} aria-labelledby="consulting-services"><div className={styles.split}><header className={styles.splitIntro}><h2 id="consulting-services">{copy("copy_consulting_advisory_areas")}</h2><p>{copy("copy_consulting_advisory_areas_intro")}</p></header><div className={styles.advisoryList}>{areas.map((a,i)=><details key={i}><summary><span className={styles.index}>{number(i)}</span><span className={styles.advisoryTitle}>{a.title}</span><ChevronDown size={20} aria-hidden="true"/></summary>{a.text&&<p>{a.text}</p>}</details>)}</div></div></section>}
    {showProcess&&<section id="process" className={styles.processBand} aria-labelledby="consulting-process"><div className={container}><header className={styles.sectionHead}><h2 id="consulting-process">{copy("copy_consulting_advisory_process")}</h2><p>{copy("copy_consulting_advisory_process_intro")}</p></header><ol className={styles.processGrid} data-count={steps.length}>{steps.map((s,i)=><li key={i}><div className={styles.processTop}><span>{number(i)}</span><span className={styles.icon}><SmartIcon title={s.title} secondary={s.text} context="method" size={26}/></span></div><h3>{s.title}</h3>{s.text&&<p>{s.text}</p>}</li>)}</ol></div></section>}
    {showOutcomes&&<section id="outcomes" className={`${container} ${styles.section}`} aria-labelledby="consulting-outcomes"><header className={styles.sectionHead}><h2 id="consulting-outcomes">{copy("copy_consulting_advisory_outcomes")}</h2><p>{copy("copy_consulting_advisory_outcomes_intro")}</p></header><ul className={styles.outcomeList}>{outcomes.map((o,i)=><li key={i}><span className={styles.icon}><SmartIcon title={o.title} secondary={o.text} size={25}/></span><div><h3>{o.title}</h3>{o.text&&<p>{o.text}</p>}</div></li>)}</ul></section>}
    {reviews.length>0&&<section id="client-feedback" className={styles.band} aria-labelledby="consulting-feedback"><div className={container}><header className={styles.sectionHead}><div><p className={styles.eyebrow}><SiteText name="copy_consulting_client_feedback_client_feedback"/></p><h2 id="consulting-feedback"><SiteText name="copy_consulting_client_feedback_what_clients_say"/></h2></div><p><SiteText name="copy_consulting_client_feedback_perspectives_from_people_i_have_worked_with"/></p></header><ul className={styles.reviewGrid}>{reviews.map((r,i)=><li key={`${r.name}-${i}`}><Quote size={26} className={styles.quoteIcon} aria-hidden="true"/>{r.quote&&<blockquote>“{r.quote}”</blockquote>}{r.rating&&<span className={styles.stars} role="img" aria-label={`${r.rating} out of 5 stars`}>{[1,2,3,4,5].map(n=><Star key={n} size={15} fill={n<=r.rating! ? "currentColor":"none"} aria-hidden="true"/>)}</span>}<div className={styles.reviewer}>{r.image?<img src={r.image} alt="" loading="lazy" decoding="async"/>:<span><UserRound size={22} aria-hidden="true"/></span>}<div><h3>{r.name}</h3>{r.role&&<p>{r.role}</p>}</div></div><TestimonialVideo {...r}><SiteText name="copy_consulting_client_feedback_watch_testimonial"/></TestimonialVideo></li>)}</ul></div></section>}
    {faqs.length>0&&<section id="faq" className={`${container} ${styles.section}`} aria-labelledby="consulting-faq"><div className={styles.split}><div className={styles.splitIntro}><p className={styles.eyebrow}><SiteText name="copy_consulting_faq_good_to_know"/></p><h2 id="consulting-faq"><SiteText name="copy_consulting_faq_questions_about_consulting"/></h2><p><SiteText name="copy_consulting_faq_have_something_else_in_mind_get_in_touch_and_we_can_ta"/></p><Link className={styles.secondary} href={contact}><SiteText name="copy_consulting_faq_ask_a_question"/><ArrowUpRight size={16} aria-hidden="true"/></Link></div><div className={styles.faqList}>{faqs.map((f,i)=><details key={`${f.q}-${i}`}><summary>{f.q}<ChevronDown size={18} aria-hidden="true"/></summary><p>{f.a}</p></details>)}</div></div></section>}
    <PublicGeoSection pageKey="consulting"/>
    <section className={`${container} ${styles.section}`} aria-labelledby="consulting-cta"><div className={styles.finalCta}><div><h2 id="consulting-cta">{copy("copy_consulting_advisory_final_title")||"Discuss your next step"}</h2>{copy("copy_consulting_advisory_final_text")&&<p>{copy("copy_consulting_advisory_final_text")}</p>}</div><BookCall id="consulting-band" dark/></div></section>
  </div>;
}
