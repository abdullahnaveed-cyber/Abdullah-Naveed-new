import type { Metadata } from "next";
import { Faq } from "@/components/sections/Faq";
import { JsonLd } from "@/components/JsonLd";
import { faqLd } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/seo";
import { getFaqs } from "@/lib/content";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ path: "/faq", title: "FAQ" });
}

export default async function FaqPage() {
  const [cfg, faqItems] = await Promise.all([getSettings(), getFaqs("home")]);
  return (
    <main className="pt-24">
      <JsonLd data={faqLd(faqItems)} />
      <Faq
        items={faqItems}
        labels={{ heading: cfg.faqHeading, subheading: cfg.faqSubheading, cta: cfg.faqCta }}
      />
    </main>
  );
}