import Link from "next/link";
import type { Metadata } from "next";
import { NOINDEX } from "@/data/site";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { getActivities } from "@/lib/activities";
import { PageHero, PageSection, CtaBand } from "@/components/layout/PageParts";
import { ActivityCards } from "@/components/activities/ActivityCards";

export const dynamic = "force-dynamic";
const description = "Explore workshops, guest sessions, alumni meetups, academic activities and professional engagements.";
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }): Promise<Metadata> {
  const metadata = buildMetadata({ path: "/activities", title: "Events & Activities", description });
  if ((await searchParams).category) return { ...metadata, robots: { index: false, follow: !NOINDEX } };
  return metadata;
}
export default async function ActivitiesPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const [items, query] = await Promise.all([getActivities(), searchParams]);
  const categories = [...new Set(items.map(a => a.category).filter(Boolean))].sort();
  const category = typeof query.category === "string" && categories.includes(query.category) ? query.category : "";
  const filtered = category ? items.filter(a => a.category === category) : items;
  return <>
    <JsonLd data={breadcrumb([["Home", "/"], ["Activities", "/activities"]])} />
    <PageHero title="Events & Activities" answer="Beyond the classroom — sharing knowledge, building connections and empowering communities." />
    <PageSection id="activity-archive" title="Explore Activities">
      <nav aria-label="Activity categories" className="mb-6 flex flex-wrap gap-2">
        {["", ...categories].map(c => <Link key={c || "all"} href={c ? `/activities?category=${encodeURIComponent(c)}` : "/activities"} aria-current={c === category ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-medium ${c === category ? "bg-brand" : "bg-card hover:bg-brand/20"}`}>{c || "All"}</Link>)}
      </nav>
      {filtered.length ? <ActivityCards items={filtered} /> : <p className="rounded-panel bg-card p-6 text-muted">No activities have been published yet.</p>}
    </PageSection>
    <CtaBand title="Invite Me to Your Next Event" text="Looking for a guest speaker, workshop trainer, academic evaluator or industry expert for your institute or organization?" cta={{ label: "Send an Invitation", href: "/contact?topic=event-invitation", id: "activity-invitation" }} />
  </>;
}
