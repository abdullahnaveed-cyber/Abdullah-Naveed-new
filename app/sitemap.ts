import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";
import { getPosts } from "@/lib/blog";
import { getCourses } from "@/lib/content";
import { getActivities } from "@/lib/activities";
import { getPage } from "@/lib/pages";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["", "/about", "/consulting", "/training", "/work-with-me", "/blog", "/faq", "/contact", "/privacy", "/terms"];
  const [posts, courses, training, activities] = await Promise.all([getPosts(), getCourses(), getPage("training"), getActivities()]);
  return [
    ...routes.map((r) => ({ url: `${SITE_URL}${r}`, lastModified: new Date() })),
    { url: `${SITE_URL}/activities` },
    ...activities.map((a) => ({ url: `${SITE_URL}/activities/${a.slug}` })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.date) })),
    ...(training?.visible === false ? [] : courses.map((course) => ({ url: `${SITE_URL}/training/${encodeURIComponent(course.slug)}` }))),
  ];
}
