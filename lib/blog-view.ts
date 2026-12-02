import type { PostMeta } from "./blog";

export type BlogQuery = { q?: string | string[]; category?: string | string[]; page?: string | string[] };
export const PAGE_SIZE = 9;
export function blogHref(category = "", q = "", page = 1) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  return `/blog${params.size ? `?${params}` : ""}`;
}
export function blogDate(date: string) {
  const d = new Date(date);
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";
}
export function blogArchive(posts: PostMeta[], query: BlogQuery) {
  const valid = posts.filter(p => /^[a-z0-9-]+$/.test(p.slug) && p.title.trim());
  const categories = [...new Set(valid.map(p => p.category.trim()).filter(Boolean))].sort((a,b) => a.localeCompare(b));
  const category = typeof query.category === "string" && categories.includes(query.category) ? query.category : "";
  const q = typeof query.q === "string" ? query.q.trim().slice(0,150) : "";
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = valid.filter(p => (!category || p.category.trim() === category) && terms.every(t => `${p.title} ${p.description} ${p.category}`.toLowerCase().includes(t)));
  const totalPages = Math.max(1,Math.ceil(matches.length/PAGE_SIZE));
  const requested = typeof query.page === "string" && /^\d{1,6}$/.test(query.page) ? Number(query.page) : 1;
  const page = Math.min(totalPages, Math.max(1,requested));
  return { categories, category, q, total: matches.length, totalPages, page, shown: matches.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE), latest: valid[0] };
}
