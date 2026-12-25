import { FaqAccordion } from "./FaqAccordion";
import type { Faq as FaqItem } from "@/data/faqs";
import { Button } from "@/components/ui/button";

export type FaqLabels = { heading: string; subheading: string; cta: string };

export function Faq({
  items,
  labels,
  headingLevel = 2,
  viewAllHref,
  viewAllLabel = "View all FAQs",
}: {
  items: FaqItem[];
  labels: FaqLabels;
  headingLevel?: 1 | 2;
  viewAllHref?: string;
  viewAllLabel?: string;
}) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section aria-labelledby="faq-heading" className="bg-white py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="min-w-0 max-w-2xl">
            <Heading id="faq-heading" className="text-2xl font-semibold tracking-tight md:text-3xl">{labels.heading}</Heading>
            {labels.subheading.trim() !== "" && <p className="mt-3 text-muted">{labels.subheading}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            {viewAllHref && <Button href={viewAllHref} data-cta="faq-view-all">{viewAllLabel}</Button>}
            {labels.cta.trim() !== "" && <Button href="/contact" data-cta="faq-contact">{labels.cta}</Button>}
          </div>
        </div>
        <div className="faq-full mt-8">
          <FaqAccordion items={items} />
        </div>
      </div>
    </section>
  );
}
