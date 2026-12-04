import { PublicGeoSection } from "@/components/seo/PublicGeoSection";
import TestimonialVideo from "@/components/sections/TestimonialVideo";
import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, Quote, Star, UserRound } from "@/components/icons/FilledIcons";
import { buildPageMetadata } from "@/lib/page-seo";
import { breadcrumb, faqLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { EditableSection } from "@/components/EditableSection";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { getAudienceTestimonials, getFaqs, getProblems, getServices } from "@/lib/content";
import { getSettings, type SettingsKey } from "@/lib/settings";
import { buildProblemItems } from "@/lib/problems";
import { getPage } from "@/lib/pages";
import styles from "./consulting.module.css";

export async function generateMetadata() { return buildPageMetadata("consulting"); }

// Keep the existing 60-second revalidation policy. No new database writes.
export const revalidate = 60;
const contact = "/contact?topic=consulting";
const container = "mx-auto max-w-7xl px-5 md:px-8";
const number = (i: number) => String(i + 1).padStart(2, "0");

function BookCall({ id, dark = false }: { id: string; dark?: boolean }) {
  return <Link href={`${contact}#book`} data-cta={id} className={`${styles.button} ${dark ? styles.darkButton : styles.primary}`}><SiteText name="copy_consulting_hero_and_navigation_book_free_call" />{" "}<ArrowUpRight size={18} aria-hidden="true" />
  </Link>;
}

export default async function ConsultingPage() {
  const [cfg, serviceRecords, faqRecords, problemItems, page, feedback] = await Promise.all([
    getSettings(), getServices("consulting"), getFaqs("consulting"), getProblems(), getPage("consulting"), getAudienceTestimonials(),
  ]);
  if (page?.visible === false) notFound();

  const services = serviceRecords.filter(s => s.title.trim());
  const problems = buildProblemItems(problemItems, cfg).business.filter(p => p.title.trim());
  const faqs = faqRecords.filter(f => f.q.trim() && f.a.trim());
  const steps = [1, 2, 3].map(i => ({ title: cfg[`step${i}Title` as SettingsKey], text: cfg[`step${i}Text` as SettingsKey] })).filter(s => s.title.trim());
  const reviews = feedback.client.slice(0, 3);
  const chapters = [
    { id: "services", label: cfg.copy_consulting_chapters_services, show: services.length > 0 },
    { id: "problems", label: cfg.copy_consulting_chapters_challenges, show: problems.length > 0 },
    { id: "process", label: cfg.copy_consulting_chapters_approach, show: steps.length > 0 },
    { id: "client-feedback", label: cfg.copy_consulting_chapters_client_feedback, show: reviews.length > 0 },
    { id: "faq", label: cfg.copy_consulting_chapters_faqs, show: faqs.length > 0 },
  ].filter(c => c.show);

  return (
    <div className={styles.page}>
      {faqs.length > 0 && <JsonLd data={faqLd(faqs)} />}
      <JsonLd data={breadcrumb([["Home", "/"], ["Consulting", "/consulting"]])} />
      <section className={`${container} ${styles.hero} site-page-hero`} aria-labelledby="consulting-heading">
        <nav className={`${styles.breadcrumb} site-page-hero-breadcrumb`} aria-label="Breadcrumb"><Link href="/"><SiteText name="copy_consulting_consulting_home" /></Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_consulting_consulting_consulting" /></span></nav>
        <div className={`${styles.heroGrid} site-page-hero-grid`}>
          <div className={styles.heroCopy}>
            <EditableSection id="consulting" label="Consulting page: heading and introduction">
              <p className={`${styles.eyebrow} site-page-hero-eyebrow`}><SiteText name="copy_consulting_consulting_strategy_systems_growth" /></p>
              <h1 id="consulting-heading">{cfg.consultingTitle?.trim() && cfg.consultingTitle.trim() !== "Consulting" ? cfg.consultingTitle : "Strategic consulting for meaningful growth."}</h1>
              <p className={`${styles.intro} site-page-hero-intro`}>{cfg.consultingIntro?.trim() || "Find a clearer direction for your business, brand and marketing. We identify priorities and turn them into a practical action plan."}</p>
            </EditableSection>
            <div className={`${styles.actions} site-page-hero-actions`}>
              <BookCall id="consulting-hero" />
              {services.length > 0 && <Link href="#services" className={styles.secondary}><SiteText name="copy_consulting_consulting_explore_services" />{" "}<ArrowDown size={16} aria-hidden="true" /></Link>}
            </div>
            <p className={styles.heroNote}><SiteText name="copy_consulting_consulting_for_business_owners_and_teams_looking_for_a_clearer_di" /></p>
          </div>
          <aside className={`${styles.roadmap} site-page-hero-panel`} aria-label="Consulting at a glance">
            <div className={styles.roadmapTop}><span className={styles.roadmapTag}><span /> {" "}<SiteText name="copy_consulting_consulting_the_consulting_approach" /></span><ArrowUpRight size={24} aria-hidden="true" /></div>
            <p className={styles.roadmapTitle}><SiteText name="copy_consulting_consulting_clarity_first" /><br /><SiteText name="copy_consulting_consulting_growth_with_purpose" /></p>
            {steps.length > 0 && <ol className={styles.roadmapList}>
              {steps.map((s, i) => <li key={i}><span className={styles.roadmapNumber}>{number(i)}</span><span className={styles.roadmapIcon}><SmartIcon title={s.title} context="method" secondary={s.text} size={21} /></span><span>{s.title}</span><ArrowRight size={15} aria-hidden="true" /></li>)}
            </ol>}
            <div className={styles.roadmapFoot}><span><SiteText name="copy_consulting_consulting_from_direction_to_action" /></span>{steps.length > 0 && <Link href="#process"><SiteText name="copy_consulting_consulting_the_process" />{" "}<ArrowDown size={14} aria-hidden="true" /></Link>}</div>
          </aside>
        </div>
        {chapters.length > 0 && <nav aria-label="On this page" className={styles.chapters}>{chapters.map(c => <Link key={c.id} href={`#${c.id}`}>{c.label}<ArrowUpRight size={13} aria-hidden="true" /></Link>)}</nav>}
      </section>

      {services.length > 0 && <section id="services" aria-labelledby="consulting-services" className={`${container} ${styles.section} py-12 md:py-16`}>
        <header className={styles.sectionHead}><div><p className={styles.eyebrow}><SiteText name="copy_consulting_services_areas_of_focus" /></p><h2 id="consulting-services"><SiteText name="copy_consulting_services_consulting_services" /></h2></div><p><SiteText name="copy_consulting_services_explore_the_areas_where_i_can_help_your_business_find_" /></p></header>
        <ul className={styles.serviceGrid}>
          {services.map((s, i) => <li className={styles.service} key={`${s.title}-${i}`}><div className={styles.cardTop}><span className={styles.icon}><SmartIcon title={s.title} secondary={s.text} fields={s} legacyUrl={s.icon} size={27} /></span><span className={styles.index}>{number(i)}</span></div><h3>{s.title}</h3>{s.text && <p>{s.text}</p>}{s.detailPath && <Link href={s.detailPath} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4">View service <ArrowRight size={15} aria-hidden="true"/></Link>}</li>)}
        </ul>
      </section>}

      {problems.length > 0 && <section id="problems" aria-labelledby="consulting-problems" className={styles.challengeSection}>
        <div className={`${container} ${styles.split} py-12 md:py-16`}>
          <div className={styles.splitIntro}><p className={styles.eyebrow}><SiteText name="copy_consulting_problems_where_to_begin" /></p><h2 id="consulting-problems"><SiteText name="copy_consulting_problems_problems_i_help_with" /></h2><p><SiteText name="copy_consulting_problems_recognize_a_challenge_in_your_own_business_a_conversat" /></p><BookCall id="consulting-problems" /></div>
          <ul className={styles.problemList}>{problems.map((p, i) => <li key={`${p.title}-${i}`}><span className={styles.icon}><SmartIcon title={p.title} secondary={p.text} context="problem" fields={p} size={24} /></span><div><h3>{p.title}</h3>{p.text && <p>{p.text}</p>}</div></li>)}</ul>
        </div>
      </section>}

      {steps.length > 0 && <section id="process" aria-labelledby="consulting-process" className={`${container} ${styles.section} py-12 md:py-16`}>
        <header className={styles.sectionHead}><div><p className={styles.eyebrow}><SiteText name="copy_consulting_process_the_process" /></p><h2 id="consulting-process">{cfg.methodName || "How it works"}</h2></div><p><SiteText name="copy_consulting_process_a_structured_approach_to_working_through_your_business" /></p></header>
        <ol className={styles.processGrid} data-count={steps.length}>{steps.map((s,i) => <li key={i}><div className={styles.processTop}><span>{number(i)}</span><span className={styles.icon}><SmartIcon title={s.title} secondary={s.text} context="method" size={26} /></span></div><h3>{s.title}</h3>{s.text && <p>{s.text}</p>}</li>)}</ol>
      </section>}

      {reviews.length > 0 && <section id="client-feedback" aria-labelledby="consulting-feedback" className={styles.challengeSection}><div className={`${container} ${styles.section} py-12 md:py-16`}>
        <header className={styles.sectionHead}><div><p className={styles.eyebrow}><SiteText name="copy_consulting_client_feedback_client_feedback" /></p><h2 id="consulting-feedback"><SiteText name="copy_consulting_client_feedback_what_clients_say" /></h2></div><p><SiteText name="copy_consulting_client_feedback_perspectives_from_people_i_have_worked_with" /></p></header>
        <ul className={styles.reviewGrid}>{reviews.map((r,i) => <li key={`${r.name}-${i}`}><Quote size={26} className={styles.quoteIcon} aria-hidden="true" />{r.quote && <blockquote>“{r.quote}”</blockquote>}{r.rating && <span className={styles.stars} role="img" aria-label={`${r.rating} out of 5 stars`}>{[1,2,3,4,5].map(n => <Star key={n} size={15} fill={n <= r.rating! ? "currentColor" : "none"} aria-hidden="true" />)}</span>}<div className={styles.reviewer}>{r.image ? <img src={r.image} alt="" loading="lazy" decoding="async" /> : <span><UserRound size={22} aria-hidden="true" /></span>}<div><h3>{r.name}</h3>{r.role && <p>{r.role}</p>}</div></div><TestimonialVideo {...r}><SiteText name="copy_consulting_client_feedback_watch_testimonial" /></TestimonialVideo></li>)}</ul>
      </div></section>}

      {faqs.length > 0 && <section id="faq" aria-labelledby="consulting-faq" className={`${container} ${styles.split} py-12 md:py-16`}><div className={styles.splitIntro}><p className={styles.eyebrow}><SiteText name="copy_consulting_faq_good_to_know" /></p><h2 id="consulting-faq"><SiteText name="copy_consulting_faq_questions_about_consulting" /></h2><p><SiteText name="copy_consulting_faq_have_something_else_in_mind_get_in_touch_and_we_can_ta" /></p><Link className={styles.secondary} href={contact}><SiteText name="copy_consulting_faq_ask_a_question" />{" "}<ArrowUpRight size={16} aria-hidden="true" /></Link></div><div className={styles.faqList}>{faqs.map((f,i) => <details key={`${f.q}-${i}`}><summary>{f.q}<ChevronDown size={18} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div></section>}
      <section className={`${container} ${styles.section} py-12 md:py-16`} aria-labelledby="consulting-cta"><div className={styles.finalCta}><div><p className={styles.eyebrow}><SiteText name="copy_consulting_consulting_cta_let_s_talk_about_your_business" /></p><h2 id="consulting-cta"><SiteText name="copy_consulting_consulting_cta_ready_to_talk_it_through" /></h2><p><SiteText name="copy_consulting_consulting_cta_a_free_call_is_the_easiest_way_to_see_if_we_re_a_fit" /></p></div><BookCall id="consulting-band" dark /></div></section>
    
      <PublicGeoSection pageKey="consulting" />
    </div>
  );
}
