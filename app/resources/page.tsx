import Link from "next/link";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { notFound } from "next/navigation";
import { listResources } from "@/lib/resources";
import { getSettings } from "@/lib/settings";
import { ResourceGate } from "@/components/resources/ResourceGate";
import { ResourcePreview } from "@/components/resources/ResourcePreview";
import { isPageOff } from "@/lib/page-visibility";
import { buildPageMetadata } from "@/lib/page-seo";
import { ChevronDown, ArrowUpRight } from "@/components/icons/FilledIcons";
import styles from "./resources.module.css";

export const dynamic = "force-dynamic";
export async function generateMetadata() { return buildPageMetadata("resources"); }

const FAQS = [
  { q: "Are these resources really free?", a: "Yes. View the free preview first, then download. Some resources ask for your name and email so updates can be sent — no spam, and you can unsubscribe at any time." },
  { q: "What will I see in the preview?", a: "The first pages of every PDF resource open in the free preview, so you can see what is inside before downloading. The full file comes with the download." },
  { q: "How long does the download link work?", a: "The download link for an email-gated resource works for 1 hour. If it expires, submit the form again to get a fresh link." },
  { q: "Can I share these resources with my team?", a: "Sharing the page link is best, so everyone gets the latest version. Downloaded copies are watermarked with the recipient name and email. © Abdullah Naveed." },
];

export default async function ResourcesPage({ searchParams }: { searchParams?: Promise<{ category?: string }> }) {
  if (await isPageOff("resources")) notFound();
  const [allResources, cfg, params] = await Promise.all([listResources(true), getSettings(), searchParams]);
  const categories = [...new Set(allResources.map((r) => r.category.trim()).filter(Boolean))];
  const activeCategory = params?.category && categories.includes(params.category) ? params.category : "";
  const resources = activeCategory ? allResources.filter((r) => r.category.trim() === activeCategory) : allResources;
  const groups = activeCategory
    ? [{ category: activeCategory, items: resources }]
    : [...categories.map((c) => ({ category: c, items: resources.filter((r) => r.category.trim() === c) })),
       ...(resources.some((r) => !r.category.trim()) ? [{ category: "General resources", items: resources.filter((r) => !r.category.trim()) }] : [])];
  return <div className={styles.page}>
    <section className={`${styles.container} ${styles.hero}`}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Resources</span></nav>
      <div className={styles.heroPanel}>
        <div>
          <p className={styles.eyebrowLight}>{cfg.resourcesEyebrow}</p>
          <h1>{cfg.resourcesTitle}</h1>
          <p className={styles.introLight}>{cfg.resourcesIntro}</p>
          <div className={styles.actions} style={{ marginTop: "1.4rem" }}>
            <a className={styles.primary} href="#resource-list">Browse free resources</a>
            <Link className={styles.ghostLight} href="/books">Browse books</Link>
          </div>
        </div>
        <ul className={styles.heroPoints}>
          <li>Free preview first, on every resource</li>
          <li>Guides, templates and checklists for practical work</li>
          <li>Direct download, no payment</li>
          <li>© Abdullah Naveed</li>
        </ul>
      </div>
      <nav className={styles.pills} aria-label="Resources sections">
        <a className={styles.pill} href="#resource-list">All resources <ChevronDown size={16} aria-hidden="true" /></a>
        <a className={styles.pill} href="#how-it-works">How it works <ChevronDown size={16} aria-hidden="true" /></a>
        <a className={styles.pill} href="#resources-faq">FAQs <ChevronDown size={16} aria-hidden="true" /></a>
      </nav>
    </section>

    <section className={styles.container} id="how-it-works" aria-label="How it works">
      <ol className={styles.steps}>
        <li><span className={styles.stepNum}>1</span><div><h2>View the free preview</h2><p>The first pages of every PDF open without downloading.</p></div></li>
        <li><span className={styles.stepNum}>2</span><div><h2>Download</h2><p>Some resources download directly; others ask for your name and email first, then download immediately and email you a copy.</p></div></li>
        <li><span className={styles.stepNum}>3</span><div><h2>Put it to work</h2><p>Apply the template or checklist to your business or studies.</p></div></li>
      </ol>
    </section>

    <section className={styles.container} id="resource-list" aria-label="Resource list">
      <div className={styles.sectionHead}>
        <p className={styles.eyebrow}>Free library</p>
        <h2>Available resources</h2>
        <p>View the free preview first, then download the full file.</p>
      </div>
      {categories.length > 0 && <nav className={styles.pills} aria-label="Resource categories" style={{ marginBottom: "1.6rem" }}>
        <a className={styles.pill} href="/resources#resource-list" aria-current={!activeCategory ? "page" : undefined} style={!activeCategory ? { background: "#cc991d", color: "#1f1c14" } : undefined}>All categories</a>
        {categories.map((c) => <a key={c} className={styles.pill} href={`/resources?category=${encodeURIComponent(c)}#resource-list`} aria-current={activeCategory === c ? "page" : undefined} style={activeCategory === c ? { background: "#cc991d", color: "#1f1c14" } : undefined}>{c}</a>)}
      </nav>}
      {resources.length === 0
        ? <div className={styles.empty}><h2>{cfg.resourcesEmptyTitle}</h2><p>{cfg.resourcesEmptyText} Explore the <Link href="/training" style={{ textDecoration: "underline", fontWeight: 700 }}>courses</Link> or <Link href="/books" style={{ textDecoration: "underline", fontWeight: 700 }}>books</Link>.</p></div>
        : <>{groups.map((g) => <div key={g.category} style={{ marginBottom: "2.4rem" }}><h3 className={styles.categoryHeading}>{g.category}</h3><div className={styles.grid}>{g.items.map((r) => <article key={r.id} className={styles.card}>
            {r.coverUrl
              ? <img decoding="async" src={r.coverUrl} alt={`${r.title} cover`} className={styles.cover} loading="lazy" />
              : <div className={styles.coverPlaceholder} aria-hidden="true"><span className={styles.coverKicker}>{r.category || "Free resource"}</span><span className={styles.coverTitle}>{r.title || "Free resource"}</span></div>}
            <div className={styles.body}>
              <span className={styles.badge}>{r.gated ? "Free · download by email" : "Free download"}</span>
              <h3><Link href={`/resources/${r.slug || r.id}`}>{r.title || "(Untitled resource)"}</Link></h3>
              {r.description && <p className={styles.desc}>{r.description}</p>}
              {r.description.length > 180 && <Link className={styles.readMore} href={`/resources/${r.slug || r.id}`}>Read full details</Link>}
              <div className={styles.cardFoot}>
                {r.previewEnabled && r.filePath && <ResourcePreview id={r.id} title={r.title} pages={r.previewPages} className={styles.previewBtn} frameClassName={styles.previewFrame} />}
                {(r.filePath || r.externalUrl)
                  ? <ResourceGate id={r.id} title={r.title} gated={r.gated} />
                  : <p className={styles.note}>Download coming soon.</p>}
              </div>
            </div>
          </article>)}</div></div>)}</>}
    </section>

    <section className={`${styles.container} ${styles.faqSplit}`} aria-labelledby="resources-faq">
      <div className={styles.faqIntro}>
        <p className={styles.eyebrow}>Good to know</p>
        <h2 id="resources-faq" className={styles.faqHeading}>Questions about free resources</h2>
        <p>Preview first, then download. If anything is unclear, ask and I will point you to the right resource.</p>
        <Link className={styles.primary} href="/contact?topic=resources#message">Ask a question <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <FaqAccordion items={FAQS} />
    </section>
  </div>;
}
