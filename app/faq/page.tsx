import type { Metadata } from "next";
import { Faq } from "@/components/sections/Faq";
import { JsonLd } from "@/components/JsonLd";
import { faqLd } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/seo";
import { getSeoFaqs } from "@/lib/content";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    path: "/faq",
    title: "Frequently Asked Questions",
    description:
      "Answers about brand strategy, AI marketing, e-commerce, consulting and training.",
  });
}

export default async function FaqPage() {
  const [cfg, faqItems] = await Promise.all([
    getSettings(),
    getSeoFaqs(),
  ]);

  return (
    <div>
      <JsonLd data={faqLd(faqItems)} />
      <Faq
        items={faqItems}
        headingLevel={1}
        labels={{
          heading: cfg.faqHeading,
          subheading: cfg.faqSubheading,
          cta: cfg.faqCta,
        }}
      />
    </div>
  );
}
