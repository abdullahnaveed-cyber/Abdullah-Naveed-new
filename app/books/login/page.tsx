import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentReader } from "@/lib/books";
import { ReaderLoginForm } from "@/components/books/BookClient";
import styles from "../books.module.css";

export const metadata: Metadata = { title: "Reader login — Books", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function BooksLoginPage() {
  if (await currentReader()) redirect("/books/my");
  return <div className={styles.page}><section className={styles.loginWrap}>
    <p className={styles.eyebrow}>Books</p>
    <h1 style={{ fontSize: "2.2rem", margin: ".6rem 0" }}>Reader login</h1>
    <p className={styles.intro} style={{ marginBottom: "1.5rem" }}>This login is only for your assigned books. Login ID and password are given to you by Abdullah Naveed — accounts cannot be created on the website.</p>
    <div className={styles.panel}><ReaderLoginForm /></div>
  </section></div>;
}
