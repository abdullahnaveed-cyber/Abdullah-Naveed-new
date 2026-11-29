import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";
import { getPosts } from "@/lib/blog";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["", "/about", "/consulting", "/training", "/work-with-me", "/blog", "/contact", "/privacy", "/terms"];
  const posts = await getPosts();
  return [
    ...routes.map((r) => ({ url: `${SITE_URL}${r}`, lastModified: new Date() })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.date) })),
  ];
}
