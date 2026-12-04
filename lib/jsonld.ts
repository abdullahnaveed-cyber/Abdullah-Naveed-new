import { SITE_URL, site } from "@/data/site";
import type { Faq } from "@/data/faqs";
import type { Course } from "@/data/courses";
import type { PostMeta } from "./blog";
import type { PublicEntity } from "./discovery-policy";

const personId = `${SITE_URL}/#person`;
export function siteGraph(s?: { name?: string; email?: string; phone?: string; sameAs?: string[]; roles?: string[]; description?: string; alternateName?: string }) {
  return { "@context": "https://schema.org", "@graph": [
    { "@type": "Person", "@id": personId, name: s?.name || site.name, url: SITE_URL,
      alternateName: s?.alternateName || undefined, jobTitle: s?.roles?.length ? s.roles : undefined, description: s?.description || undefined,
      email: s?.email || undefined, telephone: s?.phone || undefined,
      sameAs: s?.sameAs?.length ? s.sameAs : undefined },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: s?.name || site.name, url: SITE_URL, publisher: { "@id": personId } },
  ] };
}

export const breadcrumb = (items: [string, string][]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
});

export const faqLd = (items: Faq[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const coursesLd = (courses: Course[]) => ({
  "@context": "https://schema.org",
  "@graph": courses.map((c) => ({
    "@type": "Course", name: c.title, description: c.summary, url: `${SITE_URL}/training/${encodeURIComponent(c.slug)}`,
    provider: { "@id": personId },
  })),
});

export const articleLd = (p: PostMeta) => ({
  "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.description,
  datePublished: p.date, dateModified: p.date, mainEntityOfPage: `${SITE_URL}/blog/${p.slug}`,
  author: { "@id": personId }, publisher: { "@id": personId },
  image: `${SITE_URL}/api/og?title=${encodeURIComponent(p.title)}`,
});

type Contactish = { heroName?: string; heroRoles?: string; aboutLead?: string; aboutRest?: string; email: string; phone: string; instagram: string; linkedin: string; youtube: string; facebook: string; whatsapp: string };
// Same graph as siteGraph, filled from the admin settings so every page agrees.
export const siteGraphFromSettings = (c: Contactish, entity?: PublicEntity) =>
  siteGraph({ name: c.heroName, roles: (c.heroRoles || "").split("\n").map(x=>x.trim()).filter(Boolean), description: [c.aboutLead, c.aboutRest].filter(Boolean).join(" "), email: c.email, phone: c.phone, alternateName: entity?.alternateName, sameAs: [...new Set([c.instagram, c.linkedin, c.youtube, c.facebook, c.whatsapp, ...(entity?.profiles || [])].map(v=>typeof v==='string'?v.trim():'').filter(Boolean))] });

// ProfilePage describes the public About page only. Never use the private CV address.
export function profilePageLd(expertise: string[] = [], title = '', name: string = site.name, identity?: {alternateName:string;profiles:string[]}) {
  const knowsAbout = [...new Set(expertise.map(v=>typeof v==='string'?v.trim():'').filter(Boolean))];
  return { "@context":"https://schema.org", "@type":"ProfilePage", "@id":`${SITE_URL}/about#profile`, url:`${SITE_URL}/about`, mainEntity:{"@type":"Person","@id":personId, name:name.trim()||site.name, jobTitle:title.trim()||undefined, alternateName:identity?.alternateName||undefined, sameAs:identity?.profiles.length?identity.profiles:undefined, knowsAbout:knowsAbout.length?knowsAbout:undefined} };
}
export function contactPageLd(address: string) {
  return { "@context":"https://schema.org", "@type":"ContactPage", "@id":`${SITE_URL}/contact#page`, url:`${SITE_URL}/contact`, mainEntity:{"@type":"Person","@id":personId, address:address.trim()||undefined} };
}
