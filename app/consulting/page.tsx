import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUpRight, Briefcase, ChevronDown, Quote, Star, UserRound } from "@/components/icons/FilledIcons";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb, faqLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { EditableSection } from "@/components/EditableSection";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { getAudienceTestimonials, getFaqs, getProblems, getServices, getWork } from "@/lib/content";
import { getSettings, type SettingsKey } from "@/lib/settings";
import { buildProblemItems } from "@/lib/problems";
import { getPage } from "@/lib/pages";
import { workPath } from "@/lib/home-content";
import styles from "./consulting.module.css";

export const metadata = buildMetadata({ title: "Brand Strategy & AI Marketing Consulting", description: "Brand strategy and AI marketing consulting for business owners: clear positioning, AI-assisted workflows and measurable growth.", path: "/consulting" });

// Keep the existing 60-second revalidation policy. No new database writes.
export const revalidate = 60;
const contact = "/contact?topic=consulting";
const container = "mx-auto max-w-7xl px-5 md:px-8";
const number = (i: number) => String(i + 1).padStart(2, "0");

function BookCall({ id, dark = false }: { id: string; dark?: boolean }) {
  return <Link href={contact} data-cta={id} className={`${styles.button} ${dark ? styles.darkButton : styles.primary}`}>
    Book Free Call <ArrowUpRight size={18} aria-hidden="true" />
  </Link>;
}

export default async function ConsultingPage() {
  const [cfg, serviceRecords, faqRecords, problemItems, page, workRecords, feedback] = await Promise.all([
    getSettings(), getServices("consulting"), getFaqs("consulting"), getProblems(), getPage("consulting"), getWork(), getAudienceTestimonials(),
  ]);
  if (page?.visible === false) notFound();

  const services = serviceRecords.filter(s => s.title.trim());
  const problems = buildProblemItems(problemItems, cfg).business.filter(p => p.title.trim());
  const faqs = faqRecords.filter(f => f.q.trim() && f.a.trim());
  const steps = [1, 2, 3].map(i => ({ title: cfg[`step${i}Title` as SettingsKey], text: cfg[`step${i}Text` as SettingsKey] })).filter(s => s.title.trim());
  // Selected work is a general portfolio preview, not a claim that every project was consulting.
  const work = workRecords.filter(w => !w.hideOnHome && w.title.trim()).slice(0, 3);
  const reviews = feedback.client.slice(0, 3);
  const chapters = [
    { id: "services", label: "Services", show: services.length > 0 },
    { id: "problems", label: "Challenges", show: problems.length > 0 },
    { id: "process", label: "Approach", show: steps.length > 0 },
    { id: "selected-work", label: "Selected work", show: work.length > 0 },
    { id: "client-feedback", label: "Client feedback", show: reviews.length > 0 },
    { id: "faq", label: "FAQs", show: faqs.length > 0 },
  ].filter(c => c.show);

  return (
    <div className={styles.page}>
      {faqs.length > 0 && <JsonLd data={faqLd(faqs)} />}
      <JsonLd data={breadcrumb([["Home", "/"], ["Consulting", "/consulting"]])} />
      <section className={`${container} ${styles.hero}`} aria-labelledby="consulting-heading">
        <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Consulting</span></nav>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <EditableSection id="consulting" label="Consulting page: heading and introduction">
              <p className={styles.eyebrow}>Strategy · Systems · Growth</p>
              <h1 id="consulting-heading">{cfg.consultingTitle || "Brand strategy and AI marketing consulting"}</h1>
              {cfg.consultingIntro && <p className={styles.intro}>{cfg.consultingIntro}</p>}
            </EditableSection>
            <div className={styles.actions}>
              <BookCall id="consulting-hero" />
              {services.length > 0 && <Link href="#services" className={styles.secondary}>Explore services <ArrowDown size={16} aria-hidden="true" /></Link>}
            </div>
            <p className={styles.heroNote}>For business owners and teams looking for a clearer direction.</p>
          </div>
          <aside className={styles.roadmap} aria-label="Consulting at a glance">
            <div className={styles.roadmapTop}><span className={styles.roadmapTag}><span /> THE CONSULTING APPROACH</span><ArrowUpRight size={24} aria-hidden="true" /></div>
            <p className={styles.roadmapTitle}>Clarity first.<br />Growth with purpose.</p>
            {steps.length > 0 && <ol className={styles.roadmapList}>
              {steps.map((s, i) => <li key={i}><span className={styles.roadmapNumber}>{number(i)}</span><span className={styles.roadmapIcon}><SmartIcon title={s.title} context="method" secondary={s.text} size={21} /></span><span>{s.title}</span><ArrowRight size={15} aria-hidden="true" /></li>)}
            </ol>}
            <div className={styles.roadmapFoot}><span>From direction to action.</span>{steps.length > 0 && <Link href="#process">The process <ArrowDown size={14} aria-hidden="true" /></Link>}</div>
          </aside>
        </div>
        {chapters.length > 0 && <nav aria-label="On this page" className={styles.chapters}>{chapters.map(c => <Link key={c.id} href={`#${c.id}`}>{c.label}<ArrowUpRight size={13} aria-hidden="true" /></Link>)}</nav>}
      </section>

      {services.length > 0 && <section id="services" aria-labelledby="consulting-services" className={`${container} ${styles.section} py-12 md:py-16`}>
        <header className={styles.sectionHead}><div><p className={styles.eyebrow}>Areas of focus</p><h2 id="consulting-services">Consulting services</h2></div><p>Explore the areas where I can help your business find direction and build a practical plan.</p></header>
        <ul className={styles.serviceGrid}>
          {services.map((s, i) => <li className={styles.service} key={`${s.title}-${i}`}><div className={styles.cardTop}><span className={styles.icon}><SmartIcon title={s.title} secondary={s.text} fields={s} legacyUrl={s.icon} size={27} /></span><span className={styles.index}>{number(i)}</span></div><h3>{s.title}</h3>{s.text && <p>{s.text}</p>}</li>)}
        </ul>
      </section>}

      {problems.length > 0 && <section id="problems" aria-labelledby="consulting-problems" className={styles.challengeSection}>
        <div className={`${container} ${styles.split} py-12 md:py-16`}>
          <div className={styles.splitIntro}><p className={styles.eyebrow}>Where to begin</p><h2 id="consulting-problems">Problems I help with</h2><p>Recognize a challenge in your own business? A conversation is a useful starting point.</p><BookCall id="consulting-problems" /></div>
          <ul className={styles.problemList}>{problems.map((p, i) => <li key={`${p.title}-${i}`}><span className={styles.icon}><SmartIcon title={p.title} secondary={p.text} context="problem" fields={p} size={24} /></span><div><h3>{p.title}</h3>{p.text && <p>{p.text}</p>}</div></li>)}</ul>
        </div>
      </section>}

      {steps.length > 0 && <section id="process" aria-labelledby="consulting-process" className={`${container} ${styles.section} py-12 md:py-16`}>
        <header className={styles.sectionHead}><div><p className={styles.eyebrow}>The process</p><h2 id="consulting-process">{cfg.methodName || "How it works"}</h2></div><p>A structured approach to working through your business priorities, one step at a time.</p></header>
        <ol className={styles.processGrid} data-count={steps.length}>{steps.map((s,i) => <li key={i}><div className={styles.processTop}><span>{number(i)}</span><span className={styles.icon}><SmartIcon title={s.title} secondary={s.text} context="method" size={26} /></span></div><h3>{s.title}</h3>{s.text && <p>{s.text}</p>}</li>)}</ol>
      </section>}

      <section aria-labelledby="consulting-fit" className={`${container} ${styles.section} py-12 md:py-16`}>
        <div className={styles.fit}><header><p className={styles.eyebrow}>Find the right fit</p><h2 id="consulting-fit">Guidance or execution?</h2><p>Choose the kind of support your business needs.</p></header><div className={styles.fitGrid}>
          <div><span className={styles.icon}><SmartIcon title="Brand strategy" size={24} /></span><h3>Consulting</h3><p>Strategy and a practical plan that you and your team can put into action.</p><BookCall id="consulting-fit" /></div>
          <div><span className={styles.icon}><SmartIcon title="Business projects" size={24} /></span><h3>Work with me or my agency</h3><p>For businesses that need a team to carry out brand, marketing or e-commerce work.</p><Link href="/work-with-me" className={styles.secondary}>Explore agency work <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
        </div></div>
      </section>

      {work.length > 0 && <section id="selected-work" aria-labelledby="consulting-work" className={`${container} ${styles.section} py-12 md:py-16`}>
        <header className={styles.sectionHead}><div><p className={styles.eyebrow}>Portfolio</p><h2 id="consulting-work">Selected work & case studies</h2></div><Link href="/work-with-me" className={styles.secondary}>View all projects <ArrowUpRight size={16} aria-hidden="true" /></Link></header>
        <ul className={styles.workGrid}>{work.map((w,i) => {
          const detail = workPath(w.id); const href = detail || w.href;
          return <li key={w.id || i} className={styles.workCard}>
            <div className={styles.projectImage}>{w.image ? <img src={w.image} alt={w.title} loading="lazy" decoding="async" /> : <Briefcase size={40} aria-hidden="true" />}</div>
            <div className={styles.workCopy}>{w.category && <p className={styles.eyebrow}>{w.category}</p>}<h3>{w.title}</h3>{w.client && <p className={styles.client}>{w.client}</p>}{w.summary && <p>{w.summary}</p>}{href && <Link className={styles.textLink} href={href}>{detail ? "View Case Study" : "View Project"} <ArrowUpRight size={17} aria-hidden="true" /></Link>}</div>
          </li>;
        })}</ul>
      </section>}

      {reviews.length > 0 && <section id="client-feedback" aria-labelledby="consulting-feedback" className={styles.challengeSection}><div className={`${container} ${styles.section} py-12 md:py-16`}>
        <header className={styles.sectionHead}><div><p className={styles.eyebrow}>Client feedback</p><h2 id="consulting-feedback">What clients say</h2></div><p>Perspectives from people I have worked with.</p></header>
        <ul className={styles.reviewGrid}>{reviews.map((r,i) => <li key={`${r.name}-${i}`}><Quote size={26} className={styles.quoteIcon} aria-hidden="true" /><blockquote>“{r.quote}”</blockquote>{r.rating && <span className={styles.stars} role="img" aria-label={`${r.rating} out of 5 stars`}>{[1,2,3,4,5].map(n => <Star key={n} size={15} fill={n <= r.rating! ? "currentColor" : "none"} aria-hidden="true" />)}</span>}<div className={styles.reviewer}>{r.image ? <img src={r.image} alt="" loading="lazy" decoding="async" /> : <span><UserRound size={22} aria-hidden="true" /></span>}<div><h3>{r.name}</h3>{r.role && <p>{r.role}</p>}</div></div>{r.videoUrl && <a href={r.videoUrl} target="_blank" rel="noopener noreferrer" className={styles.textLink}>Watch testimonial <ArrowUpRight size={16} aria-hidden="true" /></a>}</li>)}</ul>
      </div></section>}

      {faqs.length > 0 && <section id="faq" aria-labelledby="consulting-faq" className={`${container} ${styles.split} py-12 md:py-16`}><div className={styles.splitIntro}><p className={styles.eyebrow}>Good to know</p><h2 id="consulting-faq">Questions about consulting</h2><p>Have something else in mind? Get in touch and we can talk it through.</p><Link className={styles.secondary} href={contact}>Ask a question <ArrowUpRight size={16} aria-hidden="true" /></Link></div><div className={styles.faqList}>{faqs.map((f,i) => <details key={`${f.q}-${i}`}><summary>{f.q}<ChevronDown size={18} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div></section>}
      <section className={`${container} ${styles.section} py-12 md:py-16`} aria-labelledby="consulting-cta"><div className={styles.finalCta}><div><p className={styles.eyebrow}>Let's talk about your business</p><h2 id="consulting-cta">Ready to talk it through?</h2><p>A free call is the easiest way to see if we're a fit.</p></div><BookCall id="consulting-band" dark /></div></section>
    </div>
  );
}
