"use client";
import { useState } from "react";
// Free preview toggle (2026-12-25): shows ONLY the first pages extracted
// server-side by /api/resources/preview — full file stays gated.
export function ResourcePreview({ id, title, pages, className, frameClassName }: {
  id: string; title: string; pages: number; className?: string; frameClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  return <div>
    <button type="button" className={className} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
      {open ? "Preview band karo" : `Free preview dekho — pehle ${pages} pages`}
    </button>
    {open && <div style={{ marginTop: ".8rem" }}>
      <iframe title={`${title} free preview`} src={`/api/resources/preview?id=${encodeURIComponent(id)}#toolbar=0&navpanes=0`} className={frameClassName} loading="lazy" />
      <p style={{ marginTop: ".5rem", fontSize: ".85rem" }}>
        Preview load na ho to <a href={`/api/resources/preview?id=${encodeURIComponent(id)}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline", fontWeight: 700 }}>preview alag tab mein kholo</a> (sirf pehle {pages} pages).
      </p>
    </div>}
  </div>;
}
