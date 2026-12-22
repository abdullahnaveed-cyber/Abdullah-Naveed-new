import { ChevronDown } from "@/components/icons/FilledIcons";
import type { Faq } from "@/data/faqs";

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="max-w-3xl space-y-3">
      {items.map((f, i) => (
        <details key={f.q} open={i===0} className="group rounded-card bg-card p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown size={16} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-3 text-sm text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
