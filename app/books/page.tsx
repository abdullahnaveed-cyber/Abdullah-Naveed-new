import type { Metadata } from "next";
import Link from "next/link";
import { currentReader, listBooks, priceLabel } from "@/lib/books";
import styles from "./books.module.css";

export const metadata: Metadata = {
  title: "Books by Abdullah Naveed",
  description: "Books and prompt guides by Abdullah Naveed. Read a free preview, then get licensed access to the full book in your private reader library.",
};
export const dynamic = "force-dynamic";

export default async function BooksPage() {
  const [books, reader] = await Promise.all([listBooks(true), currentReader()]);
  return <div className={styles.page}>
    <section className={`${styles.container} ${styles.hero}`}>
      <p className={styles.eyebrow}>Books</p>
      <h1>Books by Abdullah Naveed</h1>
      <p className={styles.intro}>Read a free preview of every book. Full books open in your private reader library after access is assigned to you — no downloads, your licensed copy carries your name. © Abdullah Naveed.</p>
      <div className={styles.actions} style={{ marginTop: "1.2rem" }}>
        {reader
          ? <Link className={styles.primary} href="/books/my">My books ({reader.name})</Link>
          : <Link className={styles.primary} href="/books/login">Reader login</Link>}
      </div>
    </section>
    <section className={styles.container} aria-label="Book list">
      {books.length === 0
        ? <div className={styles.empty}><h2>Books coming soon</h2><p>The first book is being prepared. Please check back shortly.</p></div>
        : <div className={styles.grid}>{books.map((book) => <article className={styles.card} key={book.id}>
            <div className={styles.cover}>{book.coverPath
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={`/api/books/${book.id}/cover`} alt={`${book.title} cover`} />
              : <span>{book.title}</span>}</div>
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
  </div>;
}
