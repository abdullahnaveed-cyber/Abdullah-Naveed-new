import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentReader, listBooks, priceLabel, readerBookIds } from "@/lib/books";
import { LogoutButton } from "@/components/books/BookClient";
import styles from "../books.module.css";

export const metadata: Metadata = { title: "My books", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function MyBooksPage() {
  const reader = await currentReader();
  if (!reader) redirect("/books/login");
  const ids = new Set(await readerBookIds(reader.id));
  const books = (await listBooks(true)).filter((b) => ids.has(b.id));
  return <div className={styles.page}>
    <section className={`${styles.container} ${styles.hero}`}>
      <p className={styles.eyebrow}>My library</p>
      <h1>Assalamualaikum, {reader.name}</h1>
      <p className={styles.intro}>These books are licensed to you personally. Each copy is watermarked with your name — please do not share your login or copies.</p>
      <div className={styles.actions} style={{ marginTop: "1.2rem" }}><LogoutButton /></div>
    </section>
    <section className={styles.container} aria-label="My assigned books">
      {books.length === 0
        ? <div className={styles.empty}><h2>No books assigned yet</h2><p>When a book is assigned to you it will appear here. Browse the <Link href="/books">books page</Link> for previews.</p></div>
        : <div className={styles.grid}>{books.map((book) => <article className={styles.card} key={book.id}>
            <div className={styles.cover}>{book.coverPath
              // eslint-disable-next-line @next/next/no-img-element
              ? <img decoding="async" loading="lazy" src={`/api/books/${book.id}/cover`} alt={`${book.title} cover`} />
              : <span>{book.title}</span>}</div>
            <div className={styles.body}>
              <span className={styles.badge}>{book.isFree ? "Free" : priceLabel(book)} · Licensed to {reader.name}</span>
              <h2>{book.title}</h2>
              <p className={styles.desc}>{book.description}</p>
              <div className={styles.actions}><Link className={styles.primary} href={`/books/read/${book.id}`}>Read now</Link></div>
            </div>
          </article>)}</div>}
    </section>
  </div>;
}
