import type { Metadata } from "next";
import { NOINDEX, SITE_URL, site } from "@/data/site";

import type { SeoFields } from "./seo-fields";

type Opts = { title?: string; description?: string; path?: string; seo?: SeoFields };

export function buildMetadata({ title, description = site.description, path = "/", seo }: Opts = {}): Metadata {
  title = seo?.seoTitle?.trim() || title;
  description = seo?.seoDescription?.trim() || description;
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name} | Brand Strategy & AI Marketing`;
  const url = `${SITE_URL}${path}`;
  const image = { url: `${SITE_URL}/api/og?title=${encodeURIComponent(title ?? site.name)}`, width: 1200, height: 630, alt: fullTitle };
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
