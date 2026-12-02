import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, MapPin, Users, Briefcase, Play, Images } from "lucide-react";
import { getActivity, getActivityPhotos, publicImage, publicHttps, activityDate } from "@/lib/activities";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { ActivityGallery } from "@/components/activities/ActivityGallery";
import s from "../activities.module.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getActivity((await params).slug);
  if (!a) return { title: "Activity not found", robots: { index: false, follow: false } };
  return buildMetadata({ path: `/activities/${a.slug}`, title: a.seoTitle || a.title, description: a.seoDescription || a.summary });
}
export default async function ActivityPage({ params }: Props) {
  const a = await getActivity((await params).slug);
  if (!a) notFound();
  const photos = (await getActivityPhotos(a.slug)).flatMap(p => { const src = publicImage(p.image); return src ? [{ id: p.id, src, caption: p.caption }] : []; });
  const image = publicImage(a.image);
  const video = publicHttps(a.videoUrl);
  const facts = [{label:"Date",value:activityDate(a.date),Icon:CalendarDays},{label:"Organization",value:a.organization,Icon:Users},{label:"Role",value:a.role,Icon:Briefcase},{label:"Location",value:a.location,Icon:MapPin}].filter(f => f.value);
  return <div className={s.page}>
    <JsonLd data={breadcrumb([["Home", "/"], ["Activities", "/activities"], [a.title, `/activities/${a.slug}`]])} />
    <section className={`${s.container} ${s.hero}`} aria-labelledby="activity-title">
      <nav className={s.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/activities">Activities</Link><span aria-hidden="true">/</span><span aria-current="page">Activity details</span></nav>
      <Link className={s.back} href="/activities"><ArrowLeft size={16} aria-hidden="true" /> All activities</Link>
      <div className={s.detailHero}>
        <div className={s.heroCopy}><p className={s.detailCategory}><SmartIcon title={a.title} secondary={a.category} fields={a} context="activity" size={20} />{a.category || "Professional activity"}</p><h1 id="activity-title">{a.title}</h1>{a.summary && <p className={s.intro}>{a.summary}</p>}<div className={s.actions}>{photos.length > 0 && <a className={s.primary} href="#activity-gallery"><Images size={17} aria-hidden="true" /> View photo gallery</a>}{video && <a className={s.secondary} href={video} target="_blank" rel="noopener noreferrer"><Play size={17} aria-hidden="true" /> Watch video <ArrowUpRight size={16} aria-hidden="true" /></a>}</div></div>
        {image && <figure className={s.detailImage}><img src={image} alt={a.title} decoding="async" /></figure>}
      </div>
      {facts.length > 0 && <dl className={s.facts}>{facts.map(({label,value,Icon}) => <div key={label}><span className={s.factIcon}><Icon size={21} strokeWidth={1.65} aria-hidden="true" /></span><div><dt>{label}</dt><dd>{value}</dd></div></div>)}</dl>}
    </section>
    {a.description && <section className={`${s.container} ${s.section} ${s.storyGrid}`} id="activity-details" aria-labelledby="story-heading"><div><p className={s.eyebrow}>The experience</p><h2 id="story-heading">About this activity</h2></div><article className={s.story}>{a.description.split(/\n+/).filter(p => p.trim()).map((p,i) => <p key={i}>{p}</p>)}</article></section>}
    {photos.length > 0 && <section id="activity-gallery" className={`${s.container} ${s.section}`} aria-labelledby="gallery-heading"><div className={s.sectionHead}><div><p className={s.eyebrow}>Moments from the event</p><h2 id="gallery-heading">Photo gallery</h2></div><p>{photos.length} {photos.length === 1 ? "photo" : "photos"} · Select an image to view it in full.</p></div><ActivityGallery photos={photos} title={a.title} /></section>}
    <section className={`${s.container} ${s.section}`} aria-labelledby="invite-heading"><div className={s.cta}><div><p className={s.spotlightLabel}>Let's collaborate</p><h2 id="invite-heading">Invite me to your next event.</h2><p>Let's discuss a workshop, guest session or professional engagement for your organization.</p></div><Link href="/contact?topic=event-invitation" className={s.primary} data-cta="activity-detail-invite">Send an invitation <ArrowRight size={17} aria-hidden="true" /></Link></div><Link className={s.back} href="/activities"><ArrowLeft size={16} aria-hidden="true" /> Explore more activities</Link></section>
  </div>;
}
