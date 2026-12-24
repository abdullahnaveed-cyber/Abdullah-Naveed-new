import Link from "next/link";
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
  { q: "Are these resources really free?", a: "Yes. Preview pehle free dekho, phir download karo. Kuch resources par naam aur email manga jata hai taake updates bheje ja saken — spam nahi, kabhi bhi unsubscribe kar sakte ho." },
  { q: "Preview mein kya dikhega?", a: "Har PDF resource ke pehle pages free preview mein khulte hain, taake download se pehle andaza ho jaye ke andar kya hai. Poori file download se milegi." },
  { q: "Download link kitni der chalega?", a: "Email-gated resource ka download link 1 ghantay ke liye hota hai. Expire ho jaye to dobara form bhar kar naya link le lo." },
  { q: "Kya main ye resources apni team ke saath share kar sakta hoon?", a: "Link share karna best hai, taake har banday ko latest version mile. © Abdullah Naveed." },
];

export default async function ResourcesPage() {
  if (await isPageOff("resources")) notFound();
  const [resources, cfg] = await Promise.all([listResources(true), getSettings()]);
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
            <Link className={styles.ghostLight} href="/books">Books dekho</Link>
          </div>
        </div>
        <ul className={styles.heroPoints}>
          <li>Har resource ka free preview pehle</li>
          <li>Guides, templates aur checklists — practical kaam ke liye</li>
          <li>Download seedha, koi payment nahi</li>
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
        <li><span className={styles.stepNum}>1</span><div><h2>Free preview dekho</h2><p>Har PDF ke pehle pages bina download kiye khul jate hain.</p></div></li>
        <li><span className={styles.stepNum}>2</span><div><h2>Download karo</h2><p>Kuch resources direct hain, kuch par naam + email ke baad link milta hai.</p></div></li>
        <li><span className={styles.stepNum}>3</span><div><h2>Kaam mein lagao</h2><p>Template/checklist ko apne business ya study par apply karo.</p></div></li>
      </ol>
    </section>

    <section className={styles.container} id="resource-list" aria-label="Resource list">
      <div className={styles.sectionHead}>
        <p className={styles.eyebrow}>Free library</p>
        <h2>Available resources</h2>
        <p>Pehle free preview dekho, phir poori file download karo.</p>
      </div>
      {resources.length === 0
        ? <div className={styles.empty}><h2>{cfg.resourcesEmptyTitle}</h2><p>{cfg.resourcesEmptyText} Explore the <Link href="/training" style={{ textDecoration: "underline", fontWeight: 700 }}>courses</Link> or <Link href="/books" style={{ textDecoration: "underline", fontWeight: 700 }}>books</Link>.</p></div>
        : <div className={styles.grid}>{resources.map((r) => <article key={r.id} className={styles.card}>
            {r.coverUrl
              ? <img decoding="async" src={r.coverUrl} alt={`${r.title} cover`} className={styles.cover} loading="lazy" />
              : <div className={styles.coverPlaceholder} aria-hidden="true"><span className={styles.coverKicker}>{r.category || "Free resource"}</span><span className={styles.coverTitle}>{r.title || "Free resource"}</span></div>}
            <div className={styles.body}>
              <span className={styles.badge}>{r.gated ? "Free · email se download" : "Free download"}</span>
              <h3><Link href={`/resources/${r.slug || r.id}`}>{r.title || "(Untitled resource)"}</Link></h3>
              {r.description && <p className={styles.desc}>{r.description}</p>}
              {r.description.length > 180 && <Link className={styles.readMore} href={`/resources/${r.slug || r.id}`}>Poori detail parho</Link>}
              <div className={styles.cardFoot}>
                {r.previewEnabled && r.filePath && <ResourcePreview id={r.id} title={r.title} pages={r.previewPages} className={styles.previewBtn} frameClassName={styles.previewFrame} />}
                {(r.filePath || r.externalUrl)
                  ? <ResourceGate id={r.id} title={r.title} gated={r.gated} />
                  : <p className={styles.note}>Download coming soon.</p>}
              </div>
            </div>
          </article>)}</div>}
    </section>

    <section className={`${styles.container} ${styles.faqSection}`} aria-labelledby="resources-faq">
      <p className={styles.eyebrow}>Good to know</p>
      <h2 id="resources-faq" className={styles.faqHeading}>Questions about free resources</h2>
      <div className={styles.faqList}>{FAQS.map((f, i) => (
        <details key={f.q} open={i === 0}>
          <summary>{f.q}<ChevronDown size={18} aria-hidden="true" className={styles.faqChevron} /></summary>
          <p>{f.a}</p>
        </details>))}
      </div>
      <div className={styles.actions} style={{ marginTop: "1.4rem" }}>
        <Link className={styles.primary} href="/contact?topic=resources#message">Ask a question <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
    </section>
  </div>;
}
