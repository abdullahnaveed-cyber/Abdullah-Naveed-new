import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, MapPin, Search, Users } from "lucide-react";
import { NOINDEX } from "@/data/site";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { getActivities, activityDate, publicImage, type Activity } from "@/lib/activities";
import s from "./activities.module.css";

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
  const metadata = buildMetadata({ path: "/activities", title: "Events & Activities", description });
  const query = await searchParams;
  if (query.category || query.q) return { ...metadata, robots: { index: false, follow: !NOINDEX } };
  return metadata;
}
function ActivityImage({ activity, eager = false }: { activity: Activity; eager?: boolean }) {
  const image = publicImage(activity.image);
  return <div className={s.cardImage}>{image ? <img src={image} alt={activity.title} loading={eager ? "eager" : "lazy"} decoding="async" /> : <span className={s.imageIcon}><SmartIcon title={activity.title} secondary={activity.category} context="activity" fields={activity} size={44} /></span>}</div>;
}
export default async function ActivitiesPage({ searchParams }: Props) {
  const [items, query] = await Promise.all([getActivities(), searchParams]);
  const categories = [...new Set(items.map(a => a.category).filter(Boolean))].sort();
  const category = typeof query.category === "string" && categories.includes(query.category) ? query.category : "";
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 150) : "";
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = items.filter(a => (!category || a.category === category) && terms.every(term => [a.title,a.category,a.organization,a.role,a.location,a.summary].join(" ").toLowerCase().includes(term)));
  const latest = items[0];
  return <div className={s.page}>
    <JsonLd data={breadcrumb([["Home", "/"], ["Activities", "/activities"]])} />
    <section className={`${s.container} ${s.hero}`} aria-labelledby="activities-heading">
      <nav className={s.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Activities</span></nav>
      <div className={s.heroGrid}>
        <div className={s.heroCopy}>
          <p className={s.eyebrow}>Beyond the classroom</p>
          <h1 id="activities-heading">Events &amp;<br className={s.desktopBreak} /> Activities<span className={s.accent}>.</span></h1>
          <p className={s.intro}>Sharing knowledge, building connections and empowering communities through workshops, guest sessions, academic activities and professional engagements.</p>
          <div className={s.actions}><a href="#activity-archive" className={s.primary}>Explore activities <ArrowDown size={17} aria-hidden="true" /></a><Link href="/contact?topic=event-invitation" className={s.secondary} data-cta="activity-hero-invite">Invite me <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
          <dl className={s.stats}><div><dt>Published activities</dt><dd>{items.length}</dd></div><div><dt>Activity categories</dt><dd>{categories.length}</dd></div></dl>
        </div>
        {latest ? <article className={s.spotlight}><ActivityImage activity={latest} eager /><div className={s.spotlightCopy}><p className={s.spotlightLabel}><span /> Latest published activity</p><p className={s.spotlightMeta}>{[latest.category,activityDate(latest.date)].filter(Boolean).join(" · ")}</p><h2>{latest.title}</h2><Link href={`/activities/${latest.slug}`} className={s.spotlightLink}>View activity <ArrowUpRight size={18} aria-hidden="true" /></Link></div></article> : <aside className={`${s.spotlight} ${s.emptySpotlight}`}><Users size={42} strokeWidth={1.65} aria-hidden="true" /><p className={s.spotlightLabel}>Professional engagements</p><p className={s.emptyHeadline}>Learning happens beyond the classroom.</p><p>Explore activities as they are published, or get in touch to plan your next event.</p></aside>}
      </div>
    </section>
    <section id="activity-archive" className={`${s.container} ${s.section}`} aria-labelledby="archive-heading">
      <div className={s.sectionHead}><div><p className={s.eyebrow}>The activity archive</p><h2 id="archive-heading">Explore activities</h2></div><p>Discover workshops, meetups and other professional engagements.</p></div>
      <div className={s.toolbar}>
        <nav aria-label="Activity categories" className={s.filters}>{["", ...categories].map(c => <Link key={c || "all"} href={archiveUrl(c,q)} aria-current={c === category ? "page" : undefined} className={s.pill}>{c || "All activities"}</Link>)}</nav>
        <form action="/activities#activity-archive" method="get" className={s.searchForm}>{category && <input type="hidden" name="category" value={category} />}<label className={s.searchBox}><Search size={17} aria-hidden="true" /><span className={s.srOnly}>Search activities</span><input type="search" name="q" defaultValue={q} maxLength={150} placeholder="Search activities…" /></label><button className={s.searchButton} type="submit">Search</button></form>
      </div>
      <div className={s.resultLine}><p>{filtered.length} {filtered.length === 1 ? "activity" : "activities"}{q ? ` matching “${q}”` : ""}</p>{(q || category) && <Link href="/activities#activity-archive">Clear filters</Link>}</div>
      {filtered.length ? <ul className={s.cards}>{filtered.map(a => <li key={a.slug} className={s.card}><Link href={`/activities/${a.slug}`} aria-label={`View ${a.title}`} className={s.cardMedia}><ActivityImage activity={a} /></Link><div className={s.cardCopy}><p className={s.cardCategory}><SmartIcon title={a.title} secondary={a.category} context="activity" fields={a} size={17} />{a.category || "Activity"}</p><h3><Link href={`/activities/${a.slug}`}>{a.title}</Link></h3>{a.summary && <p className={s.summary}>{a.summary}</p>}<div className={s.cardMeta}>{a.date && <span><CalendarDays size={15} aria-hidden="true" />{activityDate(a.date)}</span>}{a.organization && <span><Users size={15} aria-hidden="true" />{a.organization}</span>}{a.location && <span><MapPin size={15} aria-hidden="true" />{a.location}</span>}</div><Link className={s.cardLink} href={`/activities/${a.slug}`}>View activity <ArrowUpRight size={17} aria-hidden="true" /></Link></div></li>)}</ul> : <div className={s.empty}><Search size={28} aria-hidden="true" /><h3>{items.length ? "No matching activities" : "No activities published yet"}</h3><p>{items.length ? "Try another search or choose a different category." : "New activities will appear here once published."}</p>{items.length > 0 && <Link className={s.secondary} href="/activities#activity-archive">Show all activities</Link>}</div>}
    </section>
    <section className={`${s.container} ${s.section}`} aria-labelledby="invite-heading"><div className={s.cta}><div><p className={s.spotlightLabel}>Let's collaborate</p><h2 id="invite-heading">Invite me to your next event.</h2><p>Looking for a guest speaker, workshop trainer, academic evaluator or industry expert for your organization?</p></div><Link className={s.primary} href="/contact?topic=event-invitation" data-cta="activity-invitation">Send an invitation <ArrowRight size={17} aria-hidden="true" /></Link></div></section>
  </div>;
}
