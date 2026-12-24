"use client";
import { useEffect, useRef, useState } from "react";
import styles from "@/app/books/books.module.css";
// Cover priority: 1) manual cover image uploaded by admin, 2) automatic
// cover rendered from the book PDF's first page (via the free-preview file,
// which only ever contains the preview pages), 3) designed placeholder.
export function BookCover({ title, coverPath, bookId, detail = false, hasPdf = false }: { title: string; coverPath?: string | null; bookId: string; detail?: boolean; hasPdf?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [autoState, setAutoState] = useState<"idle" | "done" | "failed">("idle");
  const useAuto = !coverPath && hasPdf;
  useEffect(() => {
    if (!useAuto) return;
    let cancelled = false;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        const doc = await pdfjs.getDocument({ url: `/api/books/${encodeURIComponent(bookId)}/preview-file` }).promise;
        const page = await doc.getPage(1);
        const viewport = page.getViewport({ scale: 1.6 });
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        canvas.width = viewport.width; canvas.height = viewport.height;
        const ctx = canvas.getContext("2d"); if (!ctx) return;
        await page.render({ canvasContext: ctx, viewport }).promise;
        if (!cancelled) setAutoState("done");
      } catch { if (!cancelled) setAutoState("failed"); }
    })();
    return () => { cancelled = true; };
  }, [useAuto, bookId]);
  if (coverPath) {
    // eslint-disable-next-line @next/next/no-img-element
    return <div className={styles.cover} style={{ position: "relative", ...(detail ? { borderRadius: "1.4rem" } : {}) }}><img decoding="async" loading="lazy" src={`/api/books/${encodeURIComponent(bookId)}/cover`} alt={`${title} cover`} /><span aria-hidden="true" style={{ position: "absolute", right: ".6rem", bottom: ".6rem", background: "rgb(0 0 0/.55)", color: "#fff", fontSize: ".68rem", fontWeight: 700, padding: ".2rem .55rem", borderRadius: "999px" }}>© Abdullah Naveed</span></div>;
  }
  if (useAuto && autoState !== "failed") {
    return (
      <div className={`${styles.cover} ${styles.coverAuto}`} style={detail ? { borderRadius: "1.4rem" } : undefined} role="img" aria-label={`${title} cover`}>
        <canvas ref={canvasRef} className={styles.coverCanvas} style={{ opacity: autoState === "done" ? 1 : 0 }} />
        {autoState !== "done" && <span className={styles.coverTitle}>{title}</span>}
      </div>
    );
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
