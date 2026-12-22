import styles from "@/app/books/books.module.css";
// CSS-designed placeholder cover until the admin uploads a real cover image.
// Dark/gold book-cover look with title + author; no fake image.
export function BookCover({ title, coverPath, bookId, detail = false }: { title: string; coverPath?: string | null; bookId: string; detail?: boolean }) {
  if (coverPath) {
    // eslint-disable-next-line @next/next/no-img-element
    return <div className={styles.cover} style={detail ? { borderRadius: "1.4rem" } : undefined}><img decoding="async" loading="lazy" src={`/api/books/${bookId}/cover`} alt={`${title} cover`} /></div>;
  }
  return (
    <div className={`${styles.cover} ${styles.coverPlaceholder}`} style={detail ? { borderRadius: "1.4rem" } : undefined} role="img" aria-label={`${title} by Abdullah Naveed — cover coming soon`}>
      <span className={styles.coverKicker}>Abdullah Naveed</span>
      <span className={styles.coverTitle}>{title}</span>
      <span className={styles.coverRule} aria-hidden="true" />
      <span className={styles.coverAuthor}>A practical guide</span>
    </div>
  );
}
