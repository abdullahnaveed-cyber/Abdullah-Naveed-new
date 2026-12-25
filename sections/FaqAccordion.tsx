import { ChevronDown } from "@/components/icons/FilledIcons";
export type FaqItem = { q: string; a: string };
/** One identical FAQ design/behaviour on every page: golden chevron pill,
 *  first item open, smooth accordion animation (site-motion.css). */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <div className="faq-accordion">
      {items.map((f, i) => (
        <details key={`${f.q}-${i}`} open={i === 0}>
          <summary>{f.q}<span className="faq-accordion-chevron"><ChevronDown size={18} aria-hidden="true" /></span></summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
