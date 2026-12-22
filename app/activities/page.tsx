import { PublicGeoSection } from "@/components/seo/PublicGeoSection";
import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { NotifyCapture } from "@/components/NotifyCapture";
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, MapPin, Search, Users } from "@/components/icons/FilledIcons";
import { NOINDEX } from "@/data/site";
import { buildPageMetadata } from "@/lib/page-seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { getActivities, activityDate, publicImage, type Activity } from "@/lib/activities";
import s from "./activities.module.css";
import { notFound } from "next/navigation";
import { isPageOff } from "@/lib/page-visibility";

export const dynamic = "force-dynamic";
const description = "Explore workshops, guest sessions, alumni meetups, academic activities and professional engagements.";
type Props = { searchParams: Promise<{ category?: string | string[]; q?: string | string[] }> };
const archiveUrl = (category: string, q: string) => {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  return `/activities${params.size ? `?${params}` : ""}#activity-archive`;
};
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const metadata = await buildPageMetadata("activities", { description });
  const query = await searchParams;
  const items = await getActivities();
  if (query.category || query.q || items.length===0) return { ...metadata, robots: { index: false, follow: !NOINDEX } };
  return metadata;
}
function ActivityImage({ activity, eager = false }: { activity: Activity; eager?: boolean }) {
  const image = publicImage(activity.image);
  return <div className={s.cardImage}>{image ? <img src={image} alt={activity.title} loading={eager ? "eager" : "lazy"} decoding="async" /> : <span data-icon-badge="true" className={s.imageIcon}><SmartIcon title={activity.title} secondary={activity.category} context="activity" fields={activity} size={44} /></span>}</div>;
}
export default async function ActivitiesPage({ searchParams }: Props) {
  if (await isPageOff("activities")) notFound();
  const [items, query] = await Promise.all([getActivities(), searchParams]);
  const categories = [...new Set(items.map(a => a.category).filter(Boolean))].sort();
  const category = typeof query.category === "string" && categories.includes(query.category) ? query.category : "";
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 150) : "";
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = items.filter(a => (!category || a.category === category) && terms.every(term => [a.title,a.category,a.organization,a.role,a.location,a.summary].join(" ").toLowerCase().includes(term)));
  const latest = items[0];
  return <div className={s.page}>
    <JsonLd data={breadcrumb([["Home", "/"], ["Activities", "/activities"]])} />
    <section className={`${s.container} ${s.hero} mx-auto max-w-7xl px-5 md:px-8 site-page-hero`} aria-labelledby="activities-heading">
      <nav className={`${s.breadcrumb} site-page-hero-breadcrumb`} aria-label="Breadcrumb"><Link href="/"><SiteText name="copy_activities_activities_home" /></Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_activities_activities_activities" /></span></nav>
      <div className={`${s.heroGrid} site-page-hero-grid`}>
        <div className={s.heroCopy}>
          <p className={`${s.eyebrow} site-page-hero-eyebrow`}><SiteText name="copy_activities_activities_beyond_the_classroom" /></p>
          <h1 id="activities-heading"><SiteText name="copy_activities_activities_events" /><br className={s.desktopBreak} /> {" "}<SiteText name="copy_activities_activities_activities" /><span className={s.accent}>.</span></h1>
          <p className={`${s.intro} site-page-hero-intro`}><SiteText name="copy_activities_activities_sharing_knowledge_building_connections_and_empowering_" /></p>
          <div className={`${s.actions} site-page-hero-actions`}><a href="#activity-archive" className={s.primary}><SiteText name="copy_activities_activities_explore_activities" />{" "}<ArrowDown size={17} aria-hidden="true" /></a><Link href="/contact?topic=event-invitation" className={s.secondary} data-cta="activity-hero-invite"><SiteText name="copy_activities_activities_invite_me" />{" "}<ArrowUpRight size={17} aria-hidden="true" /></Link></div>
          <dl className={s.stats}><div><dt><SiteText name="copy_activities_activities_published_activities" /></dt><dd>{items.length}</dd></div><div><dt><SiteText name="copy_activities_activities_activity_categories" /></dt><dd>{categories.length}</dd></div></dl>
        </div>
        {latest ? <article className={`${s.spotlight} site-page-hero-panel site-page-hero-media`}><ActivityImage activity={latest} eager /><div className={s.spotlightCopy}><p className={s.spotlightLabel}><span /> {" "}<SiteText name="copy_activities_activities_latest_published_activity" /></p><p className={s.spotlightMeta}>{[latest.category,activityDate(latest.date)].filter(Boolean).join(" · ")}</p><h2>{latest.title}</h2><Link href={`/activities/${latest.slug}`} className={s.spotlightLink}><SiteText name="copy_activities_activities_view_activity" />{" "}<ArrowUpRight size={18} aria-hidden="true" /></Link></div></article> : <aside className={`${s.spotlight} ${s.emptySpotlight} site-page-hero-panel`}><Users size={42} aria-hidden="true" /><p className={s.spotlightLabel}><SiteText name="copy_activities_activities_professional_engagements" /></p><p className={s.emptyHeadline}><SiteText name="copy_activities_activities_learning_happens_beyond_the_classroom" /></p><p><SiteText name="copy_activities_activities_explore_activities_as_they_are_published_or_get_in_tou" /></p></aside>}
      </div>
    </section>
    <section id="activity-archive" className={`${s.container} ${s.section}`} aria-labelledby="archive-heading">
      <div className={s.sectionHead}><div><p className={s.eyebrow}><SiteText name="copy_activities_activity_archive_the_activity_archive" /></p><h2 id="archive-heading"><SiteText name="copy_activities_activity_archive_explore_activities" /></h2></div><p><SiteText name="copy_activities_activity_archive_discover_workshops_meetups_and_other_professional_enga" /></p></div>
      <div className={s.toolbar}>
        <nav aria-label="Activity categories" className={s.filters}>{["", ...categories].map(c => <Link key={c || "all"} href={archiveUrl(c,q)} aria-current={c === category ? "page" : undefined} className={s.pill}>{c || "All activities"}</Link>)}</nav>
        <form action="/activities#activity-archive" method="get" className={s.searchForm}>{category && <input type="hidden" name="category" value={category} />}<label className={s.searchBox}><Search size={17} aria-hidden="true" /><span className={s.srOnly}><SiteText name="copy_activities_activity_archive_search_activities" /></span><input type="search" name="q" defaultValue={q} maxLength={150} placeholder="Search activities…" /></label><button className={s.searchButton} type="submit"><SiteText name="copy_activities_activity_archive_search" /></button></form>
      </div>
      <div className={s.resultLine}><p>{filtered.length} {filtered.length === 1 ? "activity" : "activities"}{q ? ` matching “${q}”` : ""}</p>{(q || category) && <Link href="/activities#activity-archive"><SiteText name="copy_activities_activity_archive_clear_filters" /></Link>}</div>
      {filtered.length ? <ul className={s.cards}>{filtered.map(a => <li key={a.slug} className={s.card}><Link href={`/activities/${a.slug}`} aria-label={`View ${a.title}`} className={s.cardMedia}><ActivityImage activity={a} /></Link><div className={s.cardCopy}><p className={s.cardCategory}><SmartIcon title={a.title} secondary={a.category} context="activity" fields={a} size={17} />{a.category || "Activity"}</p><h3><Link href={`/activities/${a.slug}`}>{a.title}</Link></h3>{a.summary && <p className={s.summary}>{a.summary}</p>}<div className={s.cardMeta}>{a.date && <span><CalendarDays size={15} aria-hidden="true" />{activityDate(a.date)}</span>}{a.organization && <span><Users size={15} aria-hidden="true" />{a.organization}</span>}{a.location && <span><MapPin size={15} aria-hidden="true" />{a.location}</span>}</div><Link className={s.cardLink} href={`/activities/${a.slug}`}><SiteText name="copy_activities_activity_archive_view_activity" />{" "}<ArrowUpRight size={17} aria-hidden="true" /></Link></div></li>)}</ul> : <div className={s.empty}><Search size={28} aria-hidden="true" /><h3>{items.length ? "No matching activities" : "No activities published yet"}</h3><p>{items.length ? "Try another search or choose a different category." : "Workshops, guest sessions and professional engagements will appear here once published. Leave your email to hear about them, or explore courses and free resources meanwhile."}</p>{items.length > 0 ? <Link className={s.secondary} href="/activities#activity-archive"><SiteText name="copy_activities_activity_archive_show_all_activities" /></Link> : <><NotifyCapture label="Get notified about activities"/><div className="flex flex-wrap justify-center gap-2"><Link className={s.secondary} href="/training">Explore courses</Link><Link className={s.secondary} href="/resources">Free resources</Link></div></>}</div>}
    </section>
    <section className={`${s.container} ${s.section}`} aria-labelledby="invite-heading"><div className={s.cta}><div><p className={s.spotlightLabel}><SiteText name="copy_activities_invite_let_s_collaborate" /></p><h2 id="invite-heading"><SiteText name="copy_activities_invite_invite_me_to_your_next_event" /></h2><p><SiteText name="copy_activities_invite_looking_for_a_guest_speaker_workshop_trainer_academic_" /></p></div><Link className={s.primary} href="/contact?topic=event-invitation" data-cta="activity-invitation"><SiteText name="copy_activities_invite_send_an_invitation" />{" "}<ArrowRight size={17} aria-hidden="true" /></Link></div></section>
  
      <PublicGeoSection pageKey="activities" />
    </div>;
}
