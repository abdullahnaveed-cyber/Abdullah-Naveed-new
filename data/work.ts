import type { SeoFields } from "@/lib/seo-fields";
export type WorkItem = SeoFields & {
  id?: string; title: string; client: string; summary: string; href?: string; image?: string;
  category?: string; challenge?: string; strategy?: string; execution?: string; results?: string;
  hideOnHome?: boolean; richBody?:string;
};
// Add real projects here. Empty = a marked empty state is shown.
export const work: WorkItem[] = [];
