import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getResourceBySlugOrId } from "@/lib/resources";
import { ResourceGate } from "@/components/resources/ResourceGate";
import { ResourcePreview } from "@/components/resources/ResourcePreview";
import { isPageOff } from "@/lib/page-visibility";
import { buildMetadata } from "@/lib/seo";
import styles from "../resources.module.css";

// Resource detail page (2026-12-25 fix). The resources list, sitemap and
// SEO canonicals already linked to /resources/<slug>, but this route did
// not exist, so every such link — including opening a resource/preview in
// a new tab — landed on "Page not found". Accepts slug or id.
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const r = await getResourceBySlugOrId((await params).id);
  return r?.published
    ? buildMetadata({ title: r.seoTitle || `${r.title} — Free Resource`, description: r.seoDescription || r.description.slice(0, 300) || undefined, path: `/resources/${r.slug || r.id}`, seo: r })
    : { title: "Resource not found", robots: { index: false, follow: false } };
}

export default async function ResourceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  if (await isPageOff("resources")) notFound();
  const r = await getResourceBySlugOrId((await params).id);
  if (!r?.published) notFound();
  return <div className={styles.page}><section className={`${styles.container} ${styles.detail}`}>
    <div>
      {r.coverUrl
        ? <div style={{ position: "relative" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img decoding="async" src={r.coverUrl} alt={`${r.title} cover`} className={styles.cover} style={{ borderRadius: "1.4rem" }} />
            <span aria-hidden="true" style={{ position: "absolute", right: ".7rem", bottom: ".7rem", background: "rgb(0 0 0/.55)", color: "#fff", fontSize: ".72rem", fontWeight: 700, padding: ".25rem .6rem", borderRadius: "999px" }}>© Abdullah Naveed</span>
          </div>
        : <div className={styles.coverPlaceholder} style={{ borderRadius: "1.4rem" }} aria-hidden="true"><span className={styles.coverKicker}>{r.category || "Free resource"}</span><span className={styles.coverTitle}>{r.title || "Free resource"}</span></div>}
      <p className={styles.note} style={{ marginTop: "1rem" }}>© Abdullah Naveed. All rights reserved. Downloaded copies are watermarked with the recipient&apos;s name and email and may not be shared or redistributed.</p>
      <p style={{ marginTop: "1rem" }}><Link className={styles.readMore} href="/resources">← All free resources</Link></p>
    </div>
    <div style={{ display: "grid", gap: "1.25rem", alignContent: "start" }}>
      <div>
        <span className={styles.badge}>{r.gated ? "Free · download by email" : "Free download"}</span>
        <h1 style={{ fontSize: "clamp(1.9rem,4vw,2.8rem)", lineHeight: 1.1, margin: ".6rem 0", fontWeight: 700, letterSpacing: "-.03em" }}>{r.title}</h1>
        {r.category && <p className={styles.eyebrow}>{r.category}</p>}
        {r.description && <p className={styles.note} style={{ marginTop: ".6rem", whiteSpace: "pre-line" }}>{r.description}</p>}
      </div>
      {r.previewEnabled && r.filePath && <section className={styles.panel} aria-labelledby="preview-heading">
        <h2 id="preview-heading">Free preview — first {r.previewPages} pages</h2>
        <ResourcePreview id={r.id} title={r.title} pages={r.previewPages} className={styles.previewBtn} frameClassName={styles.previewFrame} />
        <p className={styles.note} style={{ marginTop: ".6rem" }}>Preview © Abdullah Naveed.</p>
      </section>}
      <section className={styles.panel} aria-labelledby="download-heading">
        <h2 id="download-heading">Download free</h2>
        {(r.filePath || r.externalUrl)
          ? <>
              <p className={styles.note} style={{ marginBottom: "1rem" }}>{r.gated
                ? "Enter your name, email and WhatsApp number. Your personal watermarked copy will download immediately on this screen and will also be emailed to you."
                : "Your watermarked copy will download immediately."}</p>
              <ResourceGate id={r.id} title={r.title} gated={r.gated} />
            </>
          : <p className={styles.note}>Download coming soon.</p>}
      </section>
    </div>
  </section></div>;
}
