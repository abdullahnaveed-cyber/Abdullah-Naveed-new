import type { Faq } from "@/data/faqs";
import { FaqAccordion } from "./FaqAccordion";
export function FaqList({ items }: { items: Faq[] }) {
  return <FaqAccordion items={items} />;
}
