import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cardPaymentsConfigured, currentReader, getBook, hasBookAccess, listAccess, PAYMENT_ACCOUNTS, priceLabel } from "@/lib/books";
import { CopyNumber, PaymentRequestForm } from "@/components/books/BookClient";
import styles from "../books.module.css";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const book = await getBook((await params).id);
  return book ? { title: `${book.title} — Book by Abdullah Naveed`, description: book.description } : { title: "Book not found" };
}

export default async function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const book = await getBook((await params).id);
  if (!book?.published) notFound();
  const reader = await currentReader();
  const assigned = reader ? hasBookAccess(await listAccess(), reader.id, book.id) : false;
  return <div className={styles.page}><section className={`${styles.container} ${styles.detail}`}>
    <div>
      <div className={styles.cover} style={{ borderRadius: "1.4rem" }}>{book.coverPath
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={`/api/books/${book.id}/cover`} alt={`${book.title} cover`} />
        : <span>{book.title}</span>}</div>
      <p className={styles.copyright}>© Abdullah Naveed. All rights reserved. Licensed copies are watermarked with the reader&apos;s name and may not be shared, copied or redistributed.</p>
    </div>
    <div style={{ display: "grid", gap: "1.25rem", alignContent: "start" }}>
      <div>
        <span className={styles.badge}>{book.isFree ? "Free book" : priceLabel(book)}</span>
        <h1 style={{ fontSize: "clamp(1.9rem,4vw,2.8rem)", lineHeight: 1.1, margin: ".6rem 0" }}>{book.title}</h1>
        <p className={styles.intro}>{book.description}</p>
        {assigned && <div className={styles.actions} style={{ marginTop: "1rem" }}><Link className={styles.primary} href={`/books/read/${book.id}`}>Read this book</Link></div>}
      </div>
      <section className={styles.panel} aria-labelledby="preview-heading">
        <h2 id="preview-heading">Free preview{book.previewPages ? ` — first ${book.previewPages} pages/prompts` : ""}</h2>
        {book.previewText
          ? <div className={styles.previewText}>{book.previewText}</div>
          : book.previewPdfPath
            ? <iframe title={`${book.title} free preview`} src={`/api/books/${book.id}/preview-file#toolbar=0&navpanes=0`} style={{ width: "100%", height: "60svh", border: 0, borderRadius: ".8rem" }} />
            : <p className={styles.note}>Preview will be added shortly.</p>}
        <p className={styles.copyright}>Preview © Abdullah Naveed.</p>
      </section>
      {!assigned && <section className={styles.panel} id="get-access" aria-labelledby="access-heading">
        <h2 id="access-heading">{book.isFree ? "Request free access" : `Get access — ${priceLabel(book)}`}</h2>
        {!book.isFree && <>
          <p className={styles.note}>Pay to any account below, then submit the payment request with your transaction ID. After verification, your reader login is created and this book is assigned to you. Card payment: {cardPaymentsConfigured ? "available at checkout" : "coming soon — please pay via account transfer for now"}.</p>
          {PAYMENT_ACCOUNTS.map((a) => <div className={styles.payRow} key={a.method}><span><strong>{a.method}</strong><br />{a.number}</span><CopyNumber number={a.number} /></div>)}
          <div style={{ height: "1rem" }} />
        </>}
        {book.isFree && <p className={styles.note}>This book is free, but access is still assigned personally so your licensed copy carries your name. Submit the request and your reader login will be shared with you.</p>}
        <PaymentRequestForm bookId={book.id} bookTitle={book.title} />
        <p className={styles.note} style={{ marginTop: "1rem" }}>Already have a reader login? <Link href="/books/login">Sign in to my books</Link></p>
      </section>}
    </div>
  </section></div>;
}
