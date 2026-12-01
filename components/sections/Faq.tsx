import { ChevronDown } from "lucide-react";
import type { Faq as FaqItem } from "@/data/faqs";
import { Button } from "@/components/ui/button";

export type FaqLabels = { heading: string; subheading: string; cta: string };

export function Faq({
  items,
  labels,
  viewAllHref,
  viewAllLabel = "View all FAQs",
}: {
  items: FaqItem[];
  labels: FaqLabels;
  viewAllHref?: string;
  viewAllLabel?: string;
}) {
  return (
    <section aria-labelledby="faq-heading" className="bg-white py-16 md:py-22">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-[1fr_1.4fr] md:px-8">
        <div>
          <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight md:text-3xl">{labels.heading}</h2>
          {labels.subheading.trim() !== "" && <p className="mt-3 text-muted">{labels.subheading}</p>}
          {labels.cta.trim() !== "" && (
            <div className="mt-6"><Button href="/contact" data-cta="faq-contact">{labels.cta}</Button></div>
          )}
        </div>
        <div>
          <div className="space-y-3">
            {items.map((f, i) => (
              <details key={i} className="group rounded-card bg-page p-5 open:bg-white open:shadow-sm open:ring-1 open:ring-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown size={16} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
