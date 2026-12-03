import type { Faq } from "@/data/faqs";

export const FAQ_PAGE_SIZE = 25;
export type FaqSort = "saved" | "az" | "za";
export type IndexedFaq = { item: Faq; index: number; searchable: string };
const normalize = (value: string) => value.normalize("NFKC").toLocaleLowerCase().trim();

export function indexFaqs(items: Faq[]): IndexedFaq[] {
  return items.map((item, index) => ({ item, index, searchable: normalize(`${item.q}\n${item.a}`) }));
}

export function filterFaqs(items: IndexedFaq[], query: string, sort: FaqSort): IndexedFaq[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const matches = words.length ? items.filter(({ searchable }) => words.every(word => searchable.includes(word))) : [...items];
  if (sort !== "saved") matches.sort((a, b) => (sort === "az" ? 1 : -1) * a.item.q.localeCompare(b.item.q) || a.index - b.index);
  return matches;
}

export function faqPage(items: IndexedFaq[], requested: number) {
  const pages = Math.max(1, Math.ceil(items.length / FAQ_PAGE_SIZE));
  const page = Math.max(1, Math.min(pages, Number.isFinite(requested) ? Math.trunc(requested) : 1));
  const offset = (page - 1) * FAQ_PAGE_SIZE;
  return { page, pages, start: items.length ? offset + 1 : 0, end: Math.min(offset + FAQ_PAGE_SIZE, items.length), rows: items.slice(offset, offset + FAQ_PAGE_SIZE) };
}
