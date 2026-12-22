import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentReader, getBook, hasBookAccess, listAccess } from "@/lib/books";
import { ReaderShell } from "@/components/books/BookClient";
import styles from "../../books.module.css";

export const metadata: Metadata = { title: "Read book", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ReadBookPage({ params }: { params: Promise<{ id: string }> }) {
  const reader = await currentReader();
  if (!reader) redirect("/books/login");
  const book = await getBook((await params).id);
  if (!book?.published) notFound();
  if (!hasBookAccess(await listAccess(), reader.id, book.id)) {
    return <div className={styles.page}><section className={`${styles.container} ${styles.hero}`}>
      <h1>Not assigned to you</h1>
      <p className={styles.intro}>“{book.title}” is not in your library yet. You can read the free preview and request access from the book page.</p>
      <div className={styles.actions} style={{ marginTop: "1.2rem" }}><Link className={styles.primary} href={`/books/${book.id}`}>View book &amp; preview</Link></div>
    </section></div>;
  }
  return <div className={styles.page}><section className={styles.container} style={{ paddingTop: "2rem", paddingBottom: "3rem" }}>
    <p className={styles.eyebrow}>Licensed to {reader.name}</p>
    <h1 style={{ fontSize: "clamp(1.7rem,3.5vw,2.4rem)", margin: ".5rem 0" }}>{book.title}</h1>
    <p className={styles.note} style={{ marginBottom: "1rem" }}>© Abdullah Naveed · Licensed to {reader.name} — do not share. Downloading and printing are disabled for licensed books.</p>
    {book.pdfPath
      ? <ReaderShell bookId={book.id} title={book.title} readerName={reader.name} />
      : <div className={styles.empty}><h2>Book file is being prepared</h2><p>Your access is assigned. The PDF will appear here once uploaded.</p></div>}
    <div className={styles.actions} style={{ marginTop: "1.2rem" }}><Link className={styles.secondary} href="/books/my">Back to my books</Link></div>
  </section></div>;
}
