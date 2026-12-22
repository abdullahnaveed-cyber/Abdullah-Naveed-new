import Link from "next/link";
import { PublicGeoSection } from "@/components/seo/PublicGeoSection";
import { SiteText } from "@/components/edit/SiteText";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowDown, ArrowDownToLine, ArrowUpRight, BriefcaseBusiness } from "@/components/icons/FilledIcons";
import { buildPageMetadata } from "@/lib/page-seo";
import { getPublicEntity } from "@/lib/public-entity";
import { breadcrumb, siteGraphFromSettings, profilePageLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { EditableSection } from "@/components/EditableSection";
import { CtaBand } from "@/components/layout/PageParts";
import { Button } from "@/components/ui/button";
import { CountUp } from "@/components/ui/CountUp";
import { getSettings, type SettingsKey } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { getRoles, type RoleItem } from "@/lib/roles";
import { getProfile } from "@/lib/profile-data";
import { CertificationCard } from "@/components/credentials/CertificationCard";
import { StoryPortrait } from "@/components/about/StoryPortrait";
import { photoSrc } from "@/lib/photo";
import { getCvConfig } from "@/lib/cv-data";
import styles from "./about.module.css";

export async function generateMetadata() { return buildPageMetadata("about"); }
export const dynamic = "force-dynamic";
const container = "mx-auto max-w-7xl px-5 md:px-8";

function Section({ id, title, children, label }: { id: string; title: ReactNode; children: ReactNode; label?: ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-heading`} className={`${container} ${styles.section} py-12 md:py-14`}>
    <div className={styles.sectionHeader}>
      {label && <p className={`${styles.eyebrow} site-page-hero-eyebrow`}>{label}</p>}
      <h2 id={`${id}-heading`} className={styles.sectionTitle}>{title}</h2>
    </div>
    {children}
  </section>;
}

const MONTHS: Record<string, number> = { january:0, february:1, march:2, april:3, may:4, june:5, july:6, august:7, september:8, october:9, november:10, december:11, jan:0, feb:1, mar:2, apr:3, jun:5, jul:6, aug:7, sep:8, sept:8, oct:9, nov:10, dec:11 };
function dateValue(v: string): number {
  const t = v.trim().toLowerCase();
  if (!t || /present|current|now/.test(t)) return Number.MAX_SAFE_INTEGER;
  const year = Number(t.match(/\d{4}/)?.[0] ?? 0);
  const month = MONTHS[t.match(/[a-z]+/)?.[0] ?? ""] ?? 0;
  return year * 12 + month;
}
function Timeline({ roles, current }: { roles: RoleItem[]; current: boolean }) {
  const sorted = [...roles].sort((a, b) => dateValue(b.start) - dateValue(a.start));
  const nowValue = new Date().getFullYear() * 12 + new Date().getMonth();
  return <ol className={styles.timeline}>
    {sorted.map((r, i) => {
      const stillCurrent = current && (!r.end.trim() || dateValue(r.end) >= nowValue);
      const period = r.start ? [r.start, r.end || (current ? "Present" : "")].filter(Boolean).join(" – ") : r.end;
      return <li key={`${r.org}-${r.role}-${i}`} className={styles.timelineItem}>
        <div className={styles.timelineMeta}>
          <span className={styles.timelineDot} aria-hidden="true" />
          {period && <span className={styles.period}>{period}</span>}
          {stillCurrent && <span className={styles.currentTag}><SiteText name="copy_about_hero_and_navigation_current_role" /></span>}
        </div>
        <article className={styles.roleCard}>
          <h3>{r.role || r.org}</h3>
          {r.role && <p className={styles.organization}>{r.org}</p>}
          {r.note && <p className={styles.bodyText}>{r.note}</p>}
          {r.details.length > 0 && <details className={styles.roleDetails}>
            <summary><SiteText name="copy_about_hero_and_navigation_responsibilities_impact" /></summary>
            <ul>{r.details.map((b, n) => <li key={n}>{b}</li>)}</ul>
          </details>}
        </article>
      </li>;
    })}
  </ol>;
}

function Chips({ items }: { items: string[] }) {
  return <ul className={styles.chips}>{items.filter(Boolean).map((item, i) => <li key={`${item}-${i}`}>{item}</li>)}</ul>;
}

export default async function AboutPage() {
  const [cfg, page, roles, profile, cvConfig, entity] = await Promise.all([
    getSettings(), getPage("about"), getRoles(), getProfile(), getCvConfig().catch(() => null), getPublicEntity(),
  ]);
  if (page?.visible === false) notFound();
  const name = cfg.heroName.trim() || "Abdullah Naveed";
  const intro = [cfg.aboutLead, cfg.aboutRest].map(v => v.trim()).filter(Boolean).join(" ");
  const paragraphs = cfg.storyText.split(/\n+/).map(p => p.trim()).filter(Boolean);
  const photos = [...new Set([photoSrc(cfg.storyImage), photoSrc(cfg.heroImage)].filter((v): v is string => Boolean(v)))];
  const hasStory = paragraphs.length > 0 || Boolean(photoSrc(cfg.storyImage));
  const stats = [1, 2, 3, 4].map(i => ({ value: cfg[`stat${i}Value` as SettingsKey].trim(), label: cfg[`stat${i}Label` as SettingsKey].trim() })).filter(s => s.value && s.label);
  const links = [
    { id: "story", label: cfg.copy_about_links_my_story, show: hasStory },
    { id: "statement", label: cfg.copy_about_links_professional_statement, show: !!profile.statement },
    { id: "current", label: cfg.copy_about_links_current_roles, show: roles.current.length > 0 },
    { id: "past", label: cfg.copy_about_links_past_experience, show: roles.past.length > 0 },
    { id: "expertise", label: cfg.copy_about_links_expertise, show: profile.expertise.length > 0 },
    { id: "education", label: cfg.copy_about_links_education, show: profile.education.length > 0 },
    { id: "certifications", label: cfg.copy_about_links_credentials, show: profile.certifications.length > 0 },
    { id: "achievements", label: cfg.copy_about_links_achievements, show: profile.achievements.length > 0 },
    { id: "skills", label: cfg.copy_about_links_technical_skills, show: profile.skills.length > 0 },
    { id: "cv", label: cfg.copy_about_links_curriculum_vitae, show: !!cvConfig?.publicEnabled },
  ].filter(x => x.show);

  return <div className={styles.page}>
    <JsonLd data={siteGraphFromSettings(cfg, entity)} />
    <JsonLd data={profilePageLd(profile.expertise.map(item=>item.title), profile.title, name, entity)} />
    <JsonLd data={breadcrumb([["Home", "/"], ["About", "/about"]])} />

    <EditableSection id="copy-about-about-title" label="About page: heading">
      <section className={`${container} ${styles.hero} site-page-hero`} aria-labelledby="about-title">
        <nav className="site-page-hero-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_about_about_title_about" /></span></nav>
        <div className={`${styles.heroGrid} site-page-hero-grid`}>
          <div className={styles.heroMain}>
            <p className={`${styles.eyebrow} site-page-hero-eyebrow`}><SiteText name="copy_about_about_title_about_me" /></p>
            <h1 id="about-title"><SiteText name="copy_about_about_title_about" />{" "}<span>{name}</span></h1>
            {entity.alternateName && <p className="mt-2 text-sm text-muted">{entity.alternateName}</p>}
            {entity.profiles.length>0 && <div className="mt-3 flex flex-wrap gap-2" aria-label="Official profiles">{entity.profiles.map(url=><a key={url} href={url} target="_blank" rel="noopener noreferrer" className="max-w-full break-all rounded-full border px-3 py-1 text-xs underline">{new URL(url).hostname}{new URL(url).pathname!=="/"?new URL(url).pathname:""}</a>)}</div>}
            {profile.title && <p className={styles.heroTitle}>{profile.title}</p>}
            {intro && <p className={`${styles.intro} site-page-hero-intro`}>{intro}</p>}
            <div className={`${styles.actions} site-page-hero-actions`}>
              <Button href="/contact#book" data-cta="about-hero"><SiteText name="copy_about_about_title_book_free_call" />{" "}<ArrowUpRight size={16} aria-hidden="true" /></Button>
              {hasStory && <a href="#story" className={styles.textLink}><SiteText name="copy_about_about_title_read_my_story" />{" "}<ArrowDown size={16} aria-hidden="true" /></a>}
            </div>
          </div>
          {links.length > 0 && <nav aria-label="On this page" className={`${styles.chapterNav} site-page-hero-panel site-page-hero-profile`}>
            <p className={`${styles.eyebrow} site-page-hero-panel-label`}><SiteText name="copy_about_about_title_explore_my_profile" /></p>
            <ol>{links.map((link, i) => <li key={link.id}><a href={`#${link.id}`}><span className={`${styles.chapterNumber} site-page-hero-panel-number`}>{String(i + 1).padStart(2, "0")}</span><span>{link.label}</span><ArrowUpRight size={14} aria-hidden="true" /></a></li>)}</ol>
          </nav>}
        </div>
        {stats.length > 0 && <dl className={styles.stats} data-count={stats.length}>{stats.map((s, i) => <div key={`${s.label}-${i}`}><dt>{s.label}</dt><dd><CountUp value={s.value} /></dd></div>)}</dl>}
      </section>
    </EditableSection>

    {hasStory && <EditableSection id="story" label="About page: My story">
      <Section id="story" title={<SiteText name="copy_about_story_my_story" />} label={<SiteText name="copy_about_story_the_person_behind_the_work" />}>
        <div className={`${styles.storyGrid} ${photos.length === 0 ? styles.storyNoImage : ""}`}>
          {photos.length > 0 && <StoryPortrait sources={photos} name={name} />}
          <div className={styles.storyText}>
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>
      </Section>
    </EditableSection>}

    {profile.statement && <Section id="statement" title={<SiteText name="copy_about_statement_professional_statement" />}>
      <div className={styles.statement}><span aria-hidden="true">“</span><p>{profile.statement}</p></div>
    </Section>}

    {roles.current.length > 0 && <Section id="current" title={<SiteText name="copy_about_current_what_i_do_now" />} label={<SiteText name="copy_about_current_professional_journey" />}><Timeline roles={roles.current} current /></Section>}
    {roles.past.length > 0 && <Section id="past" title={<SiteText name="copy_about_past_past_experience" />} label={<SiteText name="copy_about_past_professional_journey" />}><Timeline roles={roles.past} current={false} /></Section>}

    {profile.expertise.length > 0 && <Section id="expertise" title={<SiteText name="copy_about_expertise_areas_of_expertise" />}>
      <ul className={styles.expertise}>{profile.expertise.map((x, i) => <li key={i}><SmartIcon title={x.title} context="expertise" secondary={x.text} fields={x} size={21} className="text-brand"/><div><h3>{x.title}</h3>{x.text && <p>{x.text}</p>}</div></li>)}</ul>
    </Section>}

    {profile.education.length > 0 && <Section id="education" title={<SiteText name="copy_about_education_education" />}>
      <ul className={styles.recordGrid}>{profile.education.map((e, i) => <li className={styles.record} key={i}>
        <span className={styles.recordIcon}><SmartIcon title={e.degree || e.institution} context="education" fields={e} size={20}/></span>
        <div><h3>{e.degree || e.institution}</h3>{e.degree && <p className={styles.organization}>{e.institution}</p>}{e.years && <p className={styles.recordDate}>{e.years}</p>}{e.note && <p className={styles.bodyText}>{e.note}</p>}</div>
      </li>)}</ul>
    </Section>}

    {profile.certifications.length > 0 && <Section id="certifications" title={<SiteText name="copy_about_certifications_certifications_credentials" />} label={<SiteText name="copy_about_certifications_continuous_learning" />}>
      <ul className={styles.credentials}>{profile.certifications.map((c, i) => <CertificationCard key={i} item={c} />)}</ul>
    </Section>}

    {profile.achievements.length > 0 && <Section id="achievements" title={<SiteText name="copy_about_achievements_achievements_recognition" />}>
      <ul className={styles.recordGrid}>{profile.achievements.map((a, i) => <li className={styles.record} key={i}>
        <span className={styles.recordIcon}><SmartIcon title={a.title} secondary={a.text} context="achievement" fields={a} size={20}/></span>
        <div>{a.year && <p className={styles.recordDate}>{a.year}</p>}<h3>{a.title}</h3>{a.text && <p className={styles.bodyText}>{a.text}</p>}</div>
      </li>)}</ul>
    </Section>}

    {profile.skills.length > 0 && <Section id="skills" title={<SiteText name="copy_about_skills_technical_skills" />}>
      <div className={styles.skillsGrid}>{profile.skills.map((g, i) => <article className={styles.skillGroup} key={i}><h3 className="flex items-center gap-2"><SmartIcon title={g.title} context="skills" fields={g} size={20} className="text-brand"/>{g.title}</h3><Chips items={g.items} /></article>)}</div>
    </Section>}

    {cvConfig?.publicEnabled && <Section id="cv" title={<SiteText name="copy_about_cv_curriculum_vitae" />}>
      <div className={styles.cvBand}><span className={styles.recordIcon}><BriefcaseBusiness size={24} aria-hidden="true" /></span><div><h3><SiteText name="copy_about_cv_my_professional_profile" /></h3><p><SiteText name="copy_about_cv_view_my_full_cv_or_download_the_latest_pdf" /></p></div><Button href="/cv" data-cta="about-cv"><SiteText name="copy_about_cv_view_and_download_cv" />{" "}<ArrowDownToLine size={16} aria-hidden="true" /></Button></div>
    </Section>}

    <CtaBand title={cfg.workTitle || "Want to work together?"} text={cfg.workIntro || "Tell me what you're working on and I'll suggest a next step."} cta={{ label: "Book a free call", href: "/contact#book", id: "about-band" }} />
  
      <PublicGeoSection pageKey="about" />
    </div>;
}
