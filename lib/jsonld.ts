import { SITE_URL, site } from "@/data/site";
import { contact, socials } from "@/data/contact";
import type { Faq } from "@/data/faqs";
import type { Course } from "@/data/courses";
import type { PostMeta } from "./blog";

const defaultSameAs = socials.map((s) => s.href).filter(Boolean);
const orUndef = <T,>(v: T | "" ) => (v === "" ? undefined : v);
const personId = `${SITE_URL}/#person`;

export function siteGraph(s?: { email?: string; phone?: string; sameAs?: string[] }) {
  const email = s?.email ?? contact.email;
  const phone = s?.phone ?? contact.phone;
  const sameAs = s?.sameAs ?? defaultSameAs;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person", "@id": personId, name: site.name, url: SITE_URL,
        jobTitle: "Brand Strategy & AI Marketing Consultant",
        address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
        email: orUndef(email), telephone: orUndef(phone),
        sameAs: sameAs.length ? sameAs : undefined,
        worksFor: [{ "@id": `${SITE_URL}/#graphon` }],
      },
      {
        "@type": "Organization", "@id": `${SITE_URL}/#graphon`, name: "Graphon Technology", url: SITE_URL,
        description: "Brand strategy and AI marketing consultancy.", founder: { "@id": personId },
        sameAs: sameAs.length ? sameAs : undefined,
      },
      {
        "@type": "ProfessionalService", "@id": `${SITE_URL}/#service`, name: `${site.name} | Brand Strategy & AI Marketing`,
        url: SITE_URL, description: site.description, provider: { "@id": personId },
        address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
        email: orUndef(email), telephone: orUndef(phone),
      },
    ],
  };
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
  author: { "@id": personId }, publisher: { "@id": `${SITE_URL}/#graphon` },
  image: `${SITE_URL}/api/og?title=${encodeURIComponent(p.title)}`,
});

type Contactish = { email: string; phone: string; instagram: string; linkedin: string; youtube: string; facebook: string; whatsapp: string };
// Same graph as siteGraph, filled from the admin settings so every page agrees.
export const siteGraphFromSettings = (c: Contactish) =>
  siteGraph({ email: c.email, phone: c.phone, sameAs: [c.instagram, c.linkedin, c.youtube, c.facebook, c.whatsapp].filter(Boolean) });
