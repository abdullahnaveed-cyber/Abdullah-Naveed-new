import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { FaqPreview } from "@/components/faq/FaqPreview";
import { ArrowLeft, BookOpen, Eye, Pencil } from "@/components/icons/FilledIcons";
import { getAdmin } from "@/lib/admin-auth";
import { getSeoFaqs } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import styles from "./faq.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Private FAQ preview",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noarchive: true } },
};

export default async function FaqPage() {
  // Authorization must precede all private FAQ reads. Never rely on navigation visibility.
  if (!(await getAdmin())) notFound();
  const [cfg, faqItems] = await Promise.all([getSettings(), getSeoFaqs()]);
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <nav aria-label="Preview navigation" className={styles.breadcrumb}>
          <Link href="/admin"><ArrowLeft size={12} aria-hidden="true" /> Dashboard</Link>
          <span aria-hidden="true">/</span><span>FAQ preview</span>
        </nav>
        <header className={styles.hero}>
          <div>
            <span className={styles.privateLabel}><Eye size={13} aria-hidden="true" /> Private admin preview</span>
            <h1>{cfg.faqHeading?.trim() || "Frequently asked questions"}</h1>
            {cfg.faqSubheading?.trim() && <p className={styles.intro}>{cfg.faqSubheading}</p>}
            <p className={styles.heroNote}>Browse and review your saved questions. This page is only accessible to authenticated administrators.</p>
            <Link className={styles.primary} href="/admin/content/seoFaqs"><Pencil size={14} aria-hidden="true" /> Manage FAQs</Link>
          </div>
          <div className={styles.summary}>
            <span className={styles.heroIcon}><BookOpen size={22} aria-hidden="true" /></span>
            <div><p className={styles.summaryLabel}>Saved questions</p><p className={styles.total}>{faqItems.length.toLocaleString("en-US")}</p></div>
            <p className={styles.summaryNote}>Combined FAQ library · Duplicate questions excluded</p>
          </div>
        </header>
        <FaqPreview items={faqItems} />
        {cfg.faqCta?.trim() && <div className={styles.bottom}><Link className={styles.secondary} href="/contact">{cfg.faqCta}</Link></div>}
      </div>
    </div>
  );
}
