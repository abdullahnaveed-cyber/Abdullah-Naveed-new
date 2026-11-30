import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { getServices, getWork } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { PageHero, PageSection, CtaBand } from "@/components/layout/PageParts";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = buildMetadata({ title: "Work With Me", description: "Hire Abdullah Naveed for brand, marketing and e-commerce projects, with the team at ASWA Digital.", path: "/work-with-me" });

export const revalidate = 60;

export default async function WorkWithMePage() {
  const [work, services, cfg, page] = await Promise.all([
    getWork(), getServices("workWithMe"), getSettings(), getPage("work-with-me"),
  ]);
  if (page?.visible === false) notFound();

  return (
    <>
      <JsonLd data={breadcrumb([["Home", "/"], ["Work with me", "/work-with-me"]])} />
      <PageHero
        title={cfg.workTitle}
        answer={cfg.workIntro}
        cta={{ label: "Start a project", href: "/contact?topic=hiring", id: "work-hero" }}
        editId="work"
      />
      <PageSection id="services" title="What I can help with"><ServicesGrid items={services} /></PageSection>
      <PageSection id="work" title="Selected work">
        {work.length === 0 ? <EmptyState>Selected projects are coming soon.</EmptyState> : (
          <ul className="grid gap-4 md:grid-cols-3">
            {work.map((w) => (
              <li key={w.title} className="rounded-panel bg-card p-6">{w.image && <img src={w.image} alt={w.title} className="mb-4 aspect-[4/3] w-full rounded-card object-cover" />}<p className="text-sm text-muted">{w.client}</p><h3 className="mt-1 text-lg font-semibold tracking-tight">{w.title}</h3><p className="mt-2 text-sm text-muted">{w.summary}</p></li>
            ))}
          </ul>
        )}
      </PageSection>
      <CtaBand title="Have a project in mind?" text="Send a short brief and I'll get back to you." cta={{ label: "Start a project", href: "/contact?topic=start-a-project", id: "work-band" }} />
    </>
  );
}
