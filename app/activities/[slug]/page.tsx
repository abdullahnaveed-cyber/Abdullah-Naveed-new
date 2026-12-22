import { SiteText } from "@/components/edit/SiteText";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, MapPin, Users, Briefcase, Play, Images } from "@/components/icons/FilledIcons";
import { getActivity, getActivities, getActivityPhotos, publicImage, publicHttps, activityDate } from "@/lib/activities";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { ActivityGallery } from "@/components/activities/ActivityGallery";
import { decodeRich } from "@/lib/rich-content";
import { RichBody } from "@/components/content/RichBody";
import s from "../activities.module.css";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getActivity((await params).slug);
  if (!a) return { title: "Activity not found", robots: { index: false, follow: false } };
  return buildMetadata({ path: `/activities/${a.slug}`, title: a.title, description: a.summary, seo: a });
}
export default async function ActivityPage({ params }: Props) {
  const a = await getActivity((await params).slug);
  if (!a) notFound();
  const rich=decodeRich(a.richBody);
  const photos = (await getActivityPhotos(a.slug)).flatMap(p => { const src = publicImage(p.image); return src ? [{ id: p.id, src, caption: p.caption }] : []; });
  const related=(await getActivities()).filter(item=>item.slug!==a.slug && ((a.category&&item.category===a.category)||(a.organization&&item.organization===a.organization))).slice(0,3);
  const image = publicImage(a.image);
  const video = publicHttps(a.videoUrl);
  const facts = [{label:"Date", copyKey:"copy_activities_activity_title_date" as const,value:activityDate(a.date),Icon:CalendarDays},{label:"Organization", copyKey:"copy_activities_activity_title_organization" as const,value:a.organization,Icon:Users},{label:"Role", copyKey:"copy_activities_activity_title_role" as const,value:a.role,Icon:Briefcase},{label:"Location", copyKey:"copy_activities_activity_title_location" as const,value:a.location,Icon:MapPin}].filter(f => f.value);
  return <div className={s.page}>
    <JsonLd data={breadcrumb([["Home", "/"], ["Activities", "/activities"], [a.title, `/activities/${a.slug}`]])} />
    <section className={`${s.container} ${s.hero}`} aria-labelledby="activity-title">
      <nav className={s.breadcrumb} aria-label="Breadcrumb"><Link href="/"><SiteText name="copy_activities_activity_title_home" /></Link><span aria-hidden="true">/</span><Link href="/activities"><SiteText name="copy_activities_activity_title_activities" /></Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_activities_activity_title_activity_details" /></span></nav>
      <Link className={s.back} href="/activities"><ArrowLeft size={16} aria-hidden="true" /> {" "}<SiteText name="copy_activities_activity_title_all_activities" /></Link>
      <div className={s.detailHero}>
        <div className={s.heroCopy}><p className={s.detailCategory}><SmartIcon title={a.title} secondary={a.category} fields={a} context="activity" size={20} />{a.category || "Professional activity"}</p><h1 id="activity-title">{a.title}</h1>{a.summary && <p className={s.intro}>{a.summary}</p>}<div className={s.actions}>{photos.length > 0 && <a className={s.primary} href="#activity-gallery"><Images size={17} aria-hidden="true" /> {" "}<SiteText name="copy_activities_activity_title_view_photo_gallery" /></a>}{video && <a className={s.secondary} href={video} target="_blank" rel="noopener noreferrer"><Play size={17} aria-hidden="true" /> {" "}<SiteText name="copy_activities_activity_title_watch_video" />{" "}<ArrowUpRight size={16} aria-hidden="true" /></a>}</div></div>
        {image && <figure className={s.detailImage}><img loading="lazy" src={image} alt={a.title} decoding="async" /></figure>}
      </div>
      {facts.length > 0 && <dl className={s.facts}>{facts.map(({label,value,Icon,copyKey}) => <div key={label}><span className={s.factIcon}><Icon size={21} aria-hidden="true" /></span><div><dt><SiteText name={copyKey}/></dt><dd>{value}</dd></div></div>)}</dl>}
    </section>
    {(rich!==null?rich.length>0:!!a.description) && <section className={`${s.container} ${s.section} ${s.storyGrid}`} id="activity-details" aria-labelledby="story-heading"><div><p className={s.eyebrow}><SiteText name="copy_activities_activity_details_the_experience" /></p><h2 id="story-heading"><SiteText name="copy_activities_activity_details_about_this_activity" /></h2></div><article className={s.story}>{rich!==null?<RichBody blocks={rich}/>:a.description.split(/\n+/).filter(p => p.trim()).map((p,i) => <p key={i}>{p}</p>)}</article></section>}
    {photos.length > 0 && <section id="activity-gallery" className={`${s.container} ${s.section}`} aria-labelledby="gallery-heading"><div className={s.sectionHead}><div><p className={s.eyebrow}><SiteText name="copy_activities_activity_gallery_moments_from_the_event" /></p><h2 id="gallery-heading"><SiteText name="copy_activities_activity_gallery_photo_gallery" /></h2></div><p>{photos.length} {photos.length === 1 ? "photo" : "photos"} {" "}<SiteText name="copy_activities_activity_gallery_select_an_image_to_view_it_in_full" /></p></div><ActivityGallery photos={photos} title={a.title} /></section>}
    {related.length>0&&<section className={`${s.container} ${s.section}`} aria-labelledby="related-activities"><h2 id="related-activities" className="mb-5 text-2xl font-semibold">Related activities</h2><div className={s.cards}>{related.map(item=><Link key={item.slug} href={`/activities/${item.slug}`} className={`${s.card} gap-3`}><span className={s.eyebrow}>{item.category}</span><h3 className="text-lg font-semibold break-words">{item.title}</h3>{item.summary&&<p className="text-sm">{item.summary}</p>}<span className={s.cardLink}>View activity <ArrowRight size={16}/></span></Link>)}</div></section>}
    <section className={`${s.container} ${s.section}`} aria-labelledby="invite-heading"><div className={s.cta}><div><p className={s.spotlightLabel}><SiteText name="copy_activities_invite_let_s_collaborate" /></p><h2 id="invite-heading"><SiteText name="copy_activities_invite_invite_me_to_your_next_event" /></h2><p><SiteText name="copy_activities_invite_let_s_discuss_a_workshop_guest_session_or_professional" /></p></div><Link href="/contact?topic=event-invitation" className={s.primary} data-cta="activity-detail-invite"><SiteText name="copy_activities_invite_send_an_invitation" />{" "}<ArrowRight size={17} aria-hidden="true" /></Link></div><Link className={s.back} href="/activities"><ArrowLeft size={16} aria-hidden="true" /> {" "}<SiteText name="copy_activities_invite_explore_more_activities" /></Link></section>
  </div>;
}
