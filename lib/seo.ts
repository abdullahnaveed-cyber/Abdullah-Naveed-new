import type { Metadata } from "next";
import { NOINDEX, SITE_URL, site } from "@/data/site";

import type { SeoFields } from "./seo-fields";

type Opts = { title?: string; description?: string; path?: string; seo?: SeoFields };

export function buildMetadata({ title, description = site.description, path = "/", seo }: Opts = {}): Metadata {
  title = seo?.seoTitle?.trim() || title;
  description = seo?.seoDescription?.trim() || description;
  // Firestore SEO titles may already contain the brand at the start, middle or
  // end ("Abdullah Naveed | Brand Strategy ...", "Contact Abdullah Naveed | Book
  // a Free Call, Karachi | Abdullah Naveed"). Remove every "| brand" segment and
  // any leading "brand |", then append the brand exactly once, so admin data can
  // never produce "... | Abdullah Naveed | Abdullah Naveed".
  const brandSeg = new RegExp(`^${site.name}$`, "i");
  const cleanTitle = title
    ?.split(/\s*\|\s*/)
    .map((seg) => seg.trim())
    .filter((seg) => seg && !brandSeg.test(seg))
    .join(" | ")
    .replace(new RegExp(`^${site.name}\\s*[-–—:]\\s*`, "i"), "")
    .trim();
  const fullTitle = cleanTitle ? `${cleanTitle} | ${site.name}` : site.name;
  const url = `${SITE_URL}${path}`;
  const image = seo?.ogImage?.trim() ? { url: seo.ogImage.trim(), width: 1200, height: 630, alt: fullTitle } : { url: `${SITE_URL}/api/og?title=${encodeURIComponent(title ?? site.name)}`, width: 1200, height: 630, alt: fullTitle };
  return {
    metadataBase: new URL(SITE_URL),
    title: fullTitle,
    description,
    alternates: { canonical: url },
    robots: NOINDEX ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: { title: fullTitle, description, url, siteName: site.name, type: "website", locale: "en_US", images: [image] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image.url] },
    verification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } : undefined,
  };
}
