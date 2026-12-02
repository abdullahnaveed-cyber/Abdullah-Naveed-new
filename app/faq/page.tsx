import type { Metadata } from "next";
import { Faq } from "@/components/sections/Faq";
import { JsonLd } from "@/components/JsonLd";
import { faqLd } from "@/lib/jsonld";
import { buildPageMetadata } from "@/lib/page-seo";
import { getSeoFaqs } from "@/lib/content";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("faq");
}

export default async function FaqPage() {
  const [cfg, faqItems] = await Promise.all([getSettings(), getSeoFaqs()]);
  return (
    <div className="pt-24">
      <JsonLd data={faqLd(faqItems)} />
      <Faq
        items={faqItems}
        headingLevel={1}
        labels={{ heading: cfg.faqHeading, subheading: cfg.faqSubheading, cta: cfg.faqCta }}
      />
    </div>
  );
}