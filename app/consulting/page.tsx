import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb, faqLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { PageHero, PageSection, CtaBand, CardGrid } from "@/components/layout/PageParts";
import { ServicesGrid } from "@/components/sections/ServicesGrid";
import { FaqList } from "@/components/sections/FaqList";
import { getFaqs, getProblems, getServices } from "@/lib/content";
import { getSettings, type SettingsKey } from "@/lib/settings";
import { getPage } from "@/lib/pages";

export const metadata = buildMetadata({ title: "Brand Strategy & AI Marketing Consulting", description: "Brand strategy and AI marketing consulting for business owners: clear positioning, AI-assisted workflows and measurable growth.", path: "/consulting" });

export const revalidate = 60;

export default async function ConsultingPage() {
  const [cfg, services, items, problemItems, page] = await Promise.all([
    getSettings(), getServices("consulting"), getFaqs("consulting"), getProblems(), getPage("consulting"),
  ]);
  if (page?.visible === false) notFound();

  const steps = [1, 2, 3]
    .map((i) => ({ title: cfg[`step${i}Title` as SettingsKey], text: cfg[`step${i}Text` as SettingsKey] }))
    .filter((s) => s.title);

  return (
    <>
      <JsonLd data={faqLd(items)} />
      <JsonLd data={breadcrumb([["Home", "/"], ["Consulting", "/consulting"]])} />
      <PageHero
        title={cfg.consultingTitle}
        answer={cfg.consultingIntro}
        cta={{ label: "Book Free Call", href: "/contact?topic=consulting", id: "consulting-hero" }}
        editId="consulting"
      />
      <PageSection id="problems" title="Problems I help with"><CardGrid cols={2} items={problemItems.business} /></PageSection>
      <PageSection id="services" title="Services"><ServicesGrid items={services} /></PageSection>
      <PageSection id="process" title="How it works">
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-panel bg-card p-6">
              <p className="font-pixel text-3xl font-bold text-brand">{i + 1}</p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-2 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </PageSection>
      <PageSection id="faq" title="Questions about consulting"><FaqList items={items} /></PageSection>
      <CtaBand title="Ready to talk it through?" text="A free call is the easiest way to see if we're a fit." cta={{ label: "Book Free Call", href: "/contact?topic=consulting", id: "consulting-band" }} />
    </>
  );
}
