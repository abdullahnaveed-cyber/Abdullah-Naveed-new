import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";
import { getPosts } from "@/lib/blog";
import { getCourses, getWork } from "@/lib/content";
import { getActivities } from "@/lib/activities";
import { getPage } from "@/lib/pages";
import { workPath } from "@/lib/home-content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["", "/about", "/consulting", "/training", "/work-with-me", "/blog", "/faq", "/contact", "/privacy", "/terms"];
  const [posts, courses, training, activities, work, workPage, blogPage] = await Promise.all([getPosts(), getCourses(), getPage("training"), getActivities(), getWork(), getPage("work-with-me"), getPage("blog")]);
  return [
    ...routes.filter(r => r !== "/blog" || blogPage?.visible !== false).map((r) => ({ url: `${SITE_URL}${r}`, lastModified: new Date() })),
    { url: `${SITE_URL}/activities` },
    ...(workPage?.visible === false ? [] : work.flatMap(w => { const path = workPath(w.id); return path ? [{ url: `${SITE_URL}${path}` }] : []; })),
    ...activities.map((a) => ({ url: `${SITE_URL}/activities/${a.slug}` })),
    ...(blogPage?.visible === false ? [] : posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, ...(Number.isFinite(Date.parse(p.date)) ? { lastModified: new Date(p.date) } : {}) }))),
    ...(training?.visible === false ? [] : courses.map((course) => ({ url: `${SITE_URL}/training/${encodeURIComponent(course.slug)}` }))),
  ];
}
