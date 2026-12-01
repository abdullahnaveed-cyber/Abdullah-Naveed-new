import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";
import { getPosts } from "@/lib/blog";
import { getCourses } from "@/lib/content";
import { getPage } from "@/lib/pages";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["", "/about", "/consulting", "/training", "/work-with-me", "/blog", "/faq", "/contact", "/privacy", "/terms"];
  const [posts, courses, training] = await Promise.all([getPosts(), getCourses(), getPage("training")]);
  return [
    ...routes.map((r) => ({ url: `${SITE_URL}${r}`, lastModified: new Date() })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.date) })),
    ...(training?.visible === false ? [] : courses.map((course) => ({ url: `${SITE_URL}/training/${encodeURIComponent(course.slug)}` }))),
  ];
}
