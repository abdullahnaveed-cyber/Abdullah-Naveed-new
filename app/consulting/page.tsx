import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown } from "@/components/icons/FilledIcons";
import { PublicGeoSection } from "@/components/seo/PublicGeoSection";
import { SiteText } from "@/components/edit/SiteText";
import { buildPageMetadata } from "@/lib/page-seo";
import { breadcrumb, faqLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { EditableSection } from "@/components/EditableSection";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { getFaqs, getServices } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { CONSULTING_ADVISORY_DEFAULTS } from "@/lib/consulting-copy";
import styles from "./consulting.module.css";

type AdvisoryKey = keyof typeof CONSULTING_ADVISORY_DEFAULTS;
const contact = "/contact?topic=consulting";
const container = "mx-auto max-w-7xl px-5 md:px-8";
const number = (i: number) => String(i + 1).padStart(2, "0");
export const revalidate = 60;
export async function generateMetadata() {
  return buildPageMetadata("consulting", {
    title: "Business & Brand Strategy Consulting",
    description: "Strategic advisory for business growth, brand positioning, marketing, e-commerce and AI adoption. Explore a decision-focused consulting approach.",
  });
}

export default async function ConsultingPage() {
  const [cfg, serviceRecords, faqRecords, page] = await Promise.all([
    getSettings(), getServices("consulting"), getFaqs("consulting"), getPage("consulting"),
  ]);
  if (page?.visible === false) notFound();
  const copy = (key: AdvisoryKey) => cfg[key]?.trim() || CONSULTING_ADVISORY_DEFAULTS[key];
  const title = cfg.consultingTitle?.trim() && cfg.consultingTitle.trim() !== "Consulting"
    ? cfg.consultingTitle : copy("copy_consulting_advisory_title");
  const intro = cfg.consultingIntro?.trim() || copy("copy_consulting_advisory_intro");
  const pair = (title: AdvisoryKey, text: AdvisoryKey) => ({ title: copy(title), text: copy(text) });
  const challenges = [
    pair("copy_consulting_advisory_challenge1_title", "copy_consulting_advisory_challenge1_text"),
    pair("copy_consulting_advisory_challenge2_title", "copy_consulting_advisory_challenge2_text"),
    pair("copy_consulting_advisory_challenge3_title", "copy_consulting_advisory_challenge3_text"),
    pair("copy_consulting_advisory_challenge4_title", "copy_consulting_advisory_challenge4_text"),
  ];
  const areas = [
    pair("copy_consulting_advisory_area1_title", "copy_consulting_advisory_area1_text"),
    pair("copy_consulting_advisory_area2_title", "copy_consulting_advisory_area2_text"),
    pair("copy_consulting_advisory_area3_title", "copy_consulting_advisory_area3_text"),
    pair("copy_consulting_advisory_area4_title", "copy_consulting_advisory_area4_text"),
    pair("copy_consulting_advisory_area5_title", "copy_consulting_advisory_area5_text"),
    pair("copy_consulting_advisory_area6_title", "copy_consulting_advisory_area6_text"),
  ];
  const steps = [
    pair("copy_consulting_advisory_step1_title", "copy_consulting_advisory_step1_text"),
    pair("copy_consulting_advisory_step2_title", "copy_consulting_advisory_step2_text"),
    pair("copy_consulting_advisory_step3_title", "copy_consulting_advisory_step3_text"),
  ];
  const outcomes = [
    pair("copy_consulting_advisory_outcome1_title", "copy_consulting_advisory_outcome1_text"),
    pair("copy_consulting_advisory_outcome2_title", "copy_consulting_advisory_outcome2_text"),
    pair("copy_consulting_advisory_outcome3_title", "copy_consulting_advisory_outcome3_text"),
  ];
  // Shared execution cards remain available on Work With Me. No records are deleted.
  const services = serviceRecords.filter(s => !s.workWithMe && s.title.trim());
  const faqs = faqRecords.filter(f => f.q.trim() && f.a.trim());
  const chapters = [
    { id: "problems", label: copy("copy_consulting_advisory_challenges") },
    { id: "services", label: copy("copy_consulting_advisory_areas") },
    { id: "process", label: copy("copy_consulting_advisory_process") },
    { id: "outcomes", label: copy("copy_consulting_advisory_outcomes") },
    { id: "fit", label: copy("copy_consulting_advisory_fit") },
    ...(faqs.length ? [{ id: "faq", label: cfg.copy_consulting_chapters_faqs }] : []),
  ];
  const BookCall = ({ id, dark = false }: { id: string; dark?: boolean }) => (
    <Link href={`${contact}#book`} data-cta={id} className={`${styles.button} ${dark ? styles.darkButton : styles.primary}`}>
      {copy("copy_consulting_advisory_cta")} <ArrowUpRight size={18} aria-hidden="true" />
    </Link>
  );
  return (
    <div className={styles.page}>
      {faqs.length > 0 && <JsonLd data={faqLd(faqs)} />}
      <JsonLd data={breadcrumb([["Home", "/"], ["Consulting", "/consulting"]])} />
      <section className={`${container} ${styles.hero} site-page-hero`} aria-labelledby="consulting-heading">
        <nav className={`${styles.breadcrumb} site-page-hero-breadcrumb`} aria-label="Breadcrumb">
          <Link href="/"><SiteText name="copy_consulting_consulting_home" /></Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_consulting_consulting_consulting" /></span>
        </nav>
        <div className={`${styles.heroGrid} site-page-hero-grid`}>
          <div className={styles.heroCopy}>
            <EditableSection id="consulting" label="Consulting page: heading and introduction">
              <p className={`${styles.eyebrow} site-page-hero-eyebrow`}>{copy("copy_consulting_advisory_eyebrow")}</p>
              <h1 id="consulting-heading">{title}</h1>
              <p className={`${styles.intro} site-page-hero-intro`}>{intro}</p>
            </EditableSection>
            <div className={`${styles.actions} site-page-hero-actions`}>
              <BookCall id="consulting-hero" />
              <Link href="#services" className={styles.secondary}>{copy("copy_consulting_advisory_explore")} <ArrowDown size={16} aria-hidden="true" /></Link>
            </div>
            <p className={styles.heroNote}>{copy("copy_consulting_advisory_note")}</p>
          </div>
          <aside className={`${styles.roadmap} site-page-hero-panel`} aria-label="Consulting framework">
            <div className={styles.roadmapTop}><span className={styles.roadmapTag}><span /> {copy("copy_consulting_advisory_panel_label")}</span><ArrowUpRight size={24} aria-hidden="true" /></div>
            <p className={styles.roadmapTitle}>{copy("copy_consulting_advisory_panel_title")}</p>
            <ol className={styles.roadmapList}>{steps.map((s,i) => <li key={i}><span className={styles.roadmapNumber}>{number(i)}</span><span className={styles.roadmapIcon}><SmartIcon title={s.title} context="method" secondary={s.text} size={21} /></span><span>{s.title}</span><ArrowRight size={15} aria-hidden="true" /></li>)}</ol>
            <div className={styles.roadmapFoot}><span>{copy("copy_consulting_advisory_panel_note")}</span><Link href="#process">{copy("copy_consulting_advisory_process_link")} <ArrowDown size={14} aria-hidden="true" /></Link></div>
          </aside>
        </div>
        <nav aria-label="On this page" className={styles.chapters}>{chapters.map(c => <Link key={c.id} href={`#${c.id}`}>{c.label}<ArrowUpRight size={13} aria-hidden="true" /></Link>)}</nav>
      </section>
      <section id="problems" aria-labelledby="consulting-problems" className={styles.challengeSection}>
        <div className={`${container} ${styles.split} py-12 md:py-16`}>
          <div className={styles.splitIntro}><h2 id="consulting-problems">{copy("copy_consulting_advisory_challenges")}</h2><p>{copy("copy_consulting_advisory_challenges_intro")}</p><BookCall id="consulting-problems" /></div>
          <ul className={styles.problemList}>{challenges.map((p,i) => <li key={i}><span className={styles.icon}><SmartIcon title={p.title} secondary={p.text} context="problem" size={24} /></span><div><h3>{p.title}</h3><p>{p.text}</p></div></li>)}</ul>
        </div>
      </section>
      <section id="services" aria-labelledby="consulting-services" className={`${container} ${styles.section} py-12 md:py-16`}>
        <header className={styles.sectionHead}><div><h2 id="consulting-services">{copy("copy_consulting_advisory_areas")}</h2></div><p>{copy("copy_consulting_advisory_areas_intro")}</p></header>
        <ul className={styles.serviceGrid}>{areas.map((s,i) => <li key={i} className={styles.service}><div className={styles.cardTop}><span className={styles.icon}><SmartIcon title={s.title} secondary={s.text} size={27} /></span><span className={styles.index}>{number(i)}</span></div><h3>{s.title}</h3><p>{s.text}</p></li>)}</ul>
        {services.length > 0 && <div className="mt-10"><h3 className="mb-4">{copy("copy_consulting_advisory_details")}</h3><ul className={styles.serviceGrid}>{services.map((s,i) => <li key={`${s.title}-${i}`} className={styles.service}><div className={styles.cardTop}><span className={styles.icon}><SmartIcon title={s.title} secondary={s.text} fields={s} legacyUrl={s.icon} size={27} /></span></div><h3>{s.title}</h3>{s.text && <p>{s.text}</p>}{s.detailPath && <Link href={s.detailPath} className={styles.textLink}>{copy("copy_consulting_advisory_detail_link")} <ArrowRight size={15} aria-hidden="true" /></Link>}</li>)}</ul></div>}
      </section>
      <section id="process" aria-labelledby="consulting-process" className={`${container} ${styles.section} py-12 md:py-16`}>
        <header className={styles.sectionHead}><div><h2 id="consulting-process">{copy("copy_consulting_advisory_process")}</h2></div><p>{copy("copy_consulting_advisory_process_intro")}</p></header>
        <ol className={styles.processGrid} data-count={steps.length}>{steps.map((s,i) => <li key={i}><div className={styles.processTop}><span>{number(i)}</span><span className={styles.icon}><SmartIcon title={s.title} secondary={s.text} context="method" size={26} /></span></div><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
      </section>
      <section id="outcomes" aria-labelledby="consulting-outcomes" className={styles.challengeSection}>
        <div className={`${container} ${styles.section} py-12 md:py-16`}>
          <header className={styles.sectionHead}><div><h2 id="consulting-outcomes">{copy("copy_consulting_advisory_outcomes")}</h2></div><p>{copy("copy_consulting_advisory_outcomes_intro")}</p></header>
          <ul className={styles.serviceGrid}>{outcomes.map((s,i) => <li className={styles.service} key={i}><div className={styles.cardTop}><span className={styles.icon}><SmartIcon title={s.title} secondary={s.text} size={25} /></span></div><h3>{s.title}</h3><p>{s.text}</p></li>)}</ul>
        </div>
      </section>
      <section id="fit" className={`${container} ${styles.section} py-12 md:py-16`} aria-labelledby="consulting-fit">
        <div className={styles.fit}><h2 id="consulting-fit">{copy("copy_consulting_advisory_fit")}</h2><p>{copy("copy_consulting_advisory_fit_intro")}</p><div className={styles.fitGrid}>
          <div><span className={styles.icon}><SmartIcon title="Strategy" size={24} /></span><h3>{copy("copy_consulting_advisory_fit1_title")}</h3><p>{copy("copy_consulting_advisory_fit1_text")}</p><BookCall id="consulting-fit" /></div>
          <div><span className={styles.icon}><SmartIcon title="Project delivery" size={24} /></span><h3>{copy("copy_consulting_advisory_fit2_title")}</h3><p>{copy("copy_consulting_advisory_fit2_text")}</p><Link href="/work-with-me" className={styles.secondary}>{copy("copy_consulting_advisory_fit_link")} <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        </div></div>
      </section>
      {faqs.length > 0 && <section id="faq" aria-labelledby="consulting-faq" className={`${container} ${styles.split} py-12 md:py-16`}><div className={styles.splitIntro}><p className={styles.eyebrow}><SiteText name="copy_consulting_faq_good_to_know" /></p><h2 id="consulting-faq"><SiteText name="copy_consulting_faq_questions_about_consulting" /></h2><p><SiteText name="copy_consulting_faq_have_something_else_in_mind_get_in_touch_and_we_can_ta" /></p><Link className={styles.secondary} href={contact}><SiteText name="copy_consulting_faq_ask_a_question" /> <ArrowUpRight size={16} aria-hidden="true" /></Link></div><div className={styles.faqList}>{faqs.map((f,i) => <details key={`${f.q}-${i}`}><summary>{f.q}<ChevronDown size={18} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div></section>}
      <PublicGeoSection pageKey="consulting" />
      <section className={`${container} ${styles.section} py-12 md:py-16`} aria-labelledby="consulting-cta"><div className={styles.finalCta}><div><h2 id="consulting-cta">{copy("copy_consulting_advisory_final_title")}</h2><p>{copy("copy_consulting_advisory_final_text")}</p></div><BookCall id="consulting-band" dark /></div></section>
    </div>
  );
}
