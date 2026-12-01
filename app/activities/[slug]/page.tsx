import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getActivity, getActivityPhotos, publicImage, publicHttps, activityDate } from "@/lib/activities";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { PageHero, PageSection, CtaBand } from "@/components/layout/PageParts";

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
  const photos = await getActivityPhotos(a.slug);
  const image = publicImage(a.image);
  const video = publicHttps(a.videoUrl);
  return <>
    <JsonLd data={breadcrumb([["Home", "/"], ["Activities", "/activities"], [a.title, `/activities/${a.slug}`]])} />
    <PageHero title={a.title} answer={a.summary} />
    <div className="mx-auto max-w-7xl px-5 md:px-8"><Link href="/activities" className="text-sm font-medium text-brand-dark hover:underline">← All activities</Link></div>
    <PageSection id="activity-details" title="Activity Details">
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_2fr]">
        <dl className="space-y-4 rounded-panel bg-card p-6">{[["Category", a.category], ["Date", activityDate(a.date)], ["Organization", a.organization], ["Role", a.role], ["Location", a.location]].filter(([,v]) => v).map(([k,v]) => <div key={k}><dt className="text-xs font-medium uppercase text-muted">{k}</dt><dd className="mt-1 break-words font-medium">{v}</dd></div>)}</dl>
        <article className="min-w-0 rounded-panel bg-card p-5 md:p-8">
          {image && <img src={image} alt={a.title} className="mb-6 max-h-[650px] w-full rounded-card object-contain" />}
          <div className="space-y-4 break-words leading-relaxed text-muted">{a.description.split(/\n+/).filter(Boolean).map((p,i) => <p key={i}>{p}</p>)}</div>
          {video && <a href={video} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-medium hover:bg-brand-dark hover:text-white">Watch Video</a>}
        </article>
      </div>
    </PageSection>
    {!!photos.length && <PageSection id="activity-gallery" title="Photo Gallery"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{photos.map(p => <figure key={p.id} className="rounded-panel bg-card p-3"><img src={publicImage(p.image)} alt={p.caption || `${a.title} activity photo`} loading="lazy" className="aspect-[4/3] w-full rounded-card object-contain" />{p.caption && <figcaption className="p-2 text-sm text-muted">{p.caption}</figcaption>}</figure>)}</div></PageSection>}
    <CtaBand title="Invite Me to Your Next Event" text="Let's discuss a workshop, guest session or professional engagement for your organization." cta={{ label: "Send an Invitation", href: "/contact?topic=event-invitation", id: "activity-detail-invite" }} />
  </>;
}
