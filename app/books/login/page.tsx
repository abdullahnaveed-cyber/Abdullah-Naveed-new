import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentReader } from "@/lib/books";
import { getSettings } from "@/lib/settings";
import { ReaderLoginForm } from "@/components/books/BookClient";
import styles from "../books.module.css";

export const metadata: Metadata = { title: "Reader login — Books", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function BooksLoginPage() {
  if (await currentReader()) redirect("/books/my");
  const cfg = await getSettings();
  return <div className={styles.page}><section className={styles.loginPage}>
    <div className={styles.loginShell}>
      <div className={styles.loginSide}>
        <p className={styles.eyebrowLight}>{cfg.readerLoginEyebrow}</p>
        <h1>{cfg.readerLoginTitle}</h1>
        <p>{cfg.readerLoginIntro}</p>
        <ul className={styles.loginPoints}>
          <li>Your assigned books in one private library</li>
          <li>Licensed copy watermarked with your name</li>
          <li>One login can hold multiple books</li>
        </ul>
      </div>
      <div className={styles.loginMain}>
        <h2>Sign in to my books</h2>
        <ReaderLoginForm />
        {cfg.readerLoginHelp && <p className={styles.loginHelp}>{cfg.readerLoginHelp}</p>}
        <div className={styles.loginLinks}>
          <Link href="/books">← Back to books</Link>
          <a href="https://wa.me/923455322869" target="_blank" rel="noopener noreferrer">WhatsApp Abdullah Naveed</a>
        </div>
      </div>
    </div>
  </section></div>;
}
