import type { Metadata } from "next";
import Link from "next/link";
import { currentReader, listBooks, priceLabel } from "@/lib/books";
import styles from "./books.module.css";
import { BookCover } from "@/components/books/BookCover";

export const metadata: Metadata = {
  title: "Books by Abdullah Naveed",
  description: "Books and prompt guides by Abdullah Naveed. Read a free preview, then get licensed access to the full book in your private reader library.",
};
export const dynamic = "force-dynamic";

const steps = [
  { title: "Read the free preview", text: "Every book opens with free pages/prompts so you can judge it before paying." },
  { title: "Pay and submit your transaction ID", text: "Sadapay, Nayapay or JazzCash — then send the payment request with your transaction ID." },
  { title: "Get your personal reader login", text: "After verification, Abdullah Naveed assigns the book to your login. Your licensed copy carries your name." },
];
const faqs = [
  { q: "Can I download the book?", a: "No. Books open only inside your private reader library — there is no download or print option. Your licensed copy is watermarked with your name, so please do not share it." },
  { q: "How do I pay?", a: "Pay via Sadapay, Nayapay or JazzCash to the number shown on the book page, then submit the payment request with your transaction ID. Card payment is coming soon." },
  { q: "How do I get my login?", a: "There is no self-registration. After your payment is verified, Abdullah Naveed creates your reader login himself and shares it with you. One login can hold multiple books." },
  { q: "Is the preview really free?", a: "Yes. The preview pages/prompts on every book page are free to read before you decide." },
];

export default async function BooksPage() {
  const [books, reader] = await Promise.all([listBooks(true), currentReader()]);
  return <div className={styles.page}>
    <section className={`${styles.container} ${styles.hero}`}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Books</span></nav>
      <div className={styles.heroPanel}>
        <div>
          <p className={styles.eyebrowLight}>Books &amp; prompt guides</p>
          <h1>Books by Abdullah Naveed</h1>
          <p className={styles.introLight}>Read a free preview of every book. Full books open in your private reader library after access is assigned to you — no downloads, your licensed copy carries your name. © Abdullah Naveed.</p>
          <div className={styles.actions} style={{ marginTop: "1.4rem" }}>
            {reader
              ? <Link className={styles.primary} href="/books/my">My books ({reader.name})</Link>
              : <Link className={styles.primary} href="/books/login">Reader login</Link>}
            <a className={styles.ghostLight} href="#book-list">Browse books</a>
          </div>
        </div>
        <ul className={styles.heroPoints}>
          <li>Free preview on every book</li>
          <li>Private reader library — no downloads</li>
          <li>Licensed copy watermarked with your name</li>
          <li>Pay via Sadapay, Nayapay or JazzCash</li>
        </ul>
      </div>
    </section>
    <section className={styles.container} aria-label="How it works">
      <ol className={styles.steps}>{steps.map((s, i) => <li key={s.title}><span className={styles.stepNum}>{i + 1}</span><div><h2>{s.title}</h2><p>{s.text}</p></div></li>)}</ol>
    </section>
    <section className={styles.container} id="book-list" aria-label="Book list">
      {books.length === 0
        ? <div className={styles.empty}><h2>Books coming soon</h2><p>The first book is being prepared. Please check back shortly.</p></div>
        : <div className={styles.grid}>{books.map((book) => <article className={styles.card} key={book.id}>
            <BookCover title={book.title} coverPath={book.coverPath} bookId={book.id} />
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
    <section className={`${styles.container} ${styles.faqSection}`} aria-labelledby="books-faq">
      <p className={styles.eyebrow}>Good to know</p>
      <h2 id="books-faq" className={styles.faqHeading}>Questions about books</h2>
      <div className={styles.faqList}>{faqs.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}<span aria-hidden="true" className={styles.faqChevron}>▾</span></summary><p>{f.a}</p></details>)}</div>
    </section>
  </div>;
}
