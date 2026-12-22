import type { Metadata } from "next";
import Link from "next/link";
import { currentReader, listBooks, priceLabel } from "@/lib/books";
import { getSettings } from "@/lib/settings";
import { notFound } from "next/navigation";
import { isPageOff } from "@/lib/page-visibility";
import { ChevronDown, ArrowUpRight } from "@/components/icons/FilledIcons";
import styles from "./books.module.css";
import { BookCover } from "@/components/books/BookCover";

export const metadata: Metadata = {
  title: "Books by Abdullah Naveed",
  description: "Books and prompt guides by Abdullah Naveed. Read a free preview, then get licensed access to the full book in your private reader library.",
};
export const dynamic = "force-dynamic";

export default async function BooksPage() {
  if (await isPageOff("books")) notFound();
  const [books, reader, cfg] = await Promise.all([listBooks(true), currentReader(), getSettings()]);
  const steps = [
    { title: cfg.booksStep1Title, text: cfg.booksStep1Text },
    { title: cfg.booksStep2Title, text: cfg.booksStep2Text },
    { title: cfg.booksStep3Title, text: cfg.booksStep3Text },
  ].filter(s => s.title.trim());
  const points = cfg.booksPoints.split("\n").map(s => s.trim()).filter(Boolean);
  const faqs = [1, 2, 3, 4].map(i => ({
    q: cfg[`booksFaq${i}Q` as keyof typeof cfg], a: cfg[`booksFaq${i}A` as keyof typeof cfg],
  })).filter(f => f.q.trim() && f.a.trim());
  return <div className={styles.page}>
    <section className={`${styles.container} ${styles.hero}`}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Books</span></nav>
      <div className={styles.heroPanel}>
        <div>
          <p className={styles.eyebrowLight}>{cfg.booksEyebrow}</p>
          <h1>{cfg.booksTitle}</h1>
          <p className={styles.introLight}>{cfg.booksIntro}</p>
          <div className={styles.actions} style={{ marginTop: "1.4rem" }}>
            {reader
              ? <Link className={styles.primary} href="/books/my">My books ({reader.name})</Link>
              : <Link className={styles.primary} href="/books/login">Reader login</Link>}
            <a className={styles.ghostLight} href="#book-list">Browse books</a>
          </div>
        </div>
        {points.length > 0 && <ul className={styles.heroPoints}>{points.map(p => <li key={p}>{p}</li>)}</ul>}
      </div>
    </section>
    {steps.length > 0 && <section className={styles.container} aria-label="How it works">
      <ol className={styles.steps}>{steps.map((s, i) => <li key={s.title}><span className={styles.stepNum}>{i + 1}</span><div><h2>{s.title}</h2><p>{s.text}</p></div></li>)}</ol>
    </section>}
    <section className={styles.container} id="book-list" aria-label="Book list">
      {books.length === 0
        ? <div className={styles.empty}><h2>Books coming soon</h2><p>The first book is being prepared. Please check back shortly.</p></div>
        : <div className={styles.grid}>{books.map((book) => <article className={styles.card} key={book.id}>
            <BookCover title={book.title} coverPath={book.coverPath} bookId={book.id} hasPdf={Boolean(book.pdfPath || book.previewPdfPath)} />
            <div className={styles.body}>
              <span className={styles.badge}>{book.isFree ? "Free" : priceLabel(book)}</span>
              <h2>{book.title}</h2>
              <p className={styles.desc}>{book.description}</p>
              <div className={styles.actions}>
                <Link className={styles.secondary} href={`/books/${book.id}`}>Free preview</Link>
                <Link className={styles.primary} href={`/books/${book.id}#get-access`}>{book.isFree ? "Request access" : "Buy / get access"}</Link>
              </div>
            </div>
          </article>)}</div>}
    </section>
    {faqs.length > 0 && <section className={`${styles.container} ${styles.faqSplit}`} aria-labelledby="books-faq">
      <div className={styles.faqIntro}>
        <p className={styles.eyebrow}>{cfg.booksFaqEyebrow}</p>
        <h2 id="books-faq" className={styles.faqHeading}>{cfg.booksFaqHeading}</h2>
        {cfg.booksFaqIntro && <p>{cfg.booksFaqIntro}</p>}
        <Link className={styles.primary} href="/contact?topic=books#message">Ask a question <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className={styles.faqList}>{faqs.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}<ChevronDown size={18} aria-hidden="true" /></summary><p>{f.a}</p></details>)}</div>
    </section>}
  </div>;
}
