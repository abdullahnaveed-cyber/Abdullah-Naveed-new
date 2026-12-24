"use client";
import { useState } from "react";
// Free preview toggle: shows ONLY the first pages extracted server-side by
// /api/resources/preview (watermarked) — the full file stays gated.
// "Open preview in new tab" is always visible (2026-12-25 fix).
export function ResourcePreview({ id, title, pages, className, frameClassName }: {
  id: string; title: string; pages: number; className?: string; frameClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const previewUrl = `/api/resources/preview?id=${encodeURIComponent(id)}`;
  return <div>
    <button type="button" className={className} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
      {open ? "Close preview" : `View free preview — first ${pages} pages`}
    </button>
    <p style={{ marginTop: ".5rem", fontSize: ".85rem" }}>
      <a href={previewUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline", fontWeight: 700 }}>Open preview in new tab</a>
      {" "}(first {pages} pages only).
    </p>
    {open && <div style={{ marginTop: ".8rem" }}>
      <iframe title={`${title} free preview`} src={`${previewUrl}#toolbar=0&navpanes=0`} className={frameClassName} loading="lazy" />
      <p style={{ marginTop: ".5rem", fontSize: ".85rem" }}>
        Preview not loading? <a href={previewUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline", fontWeight: 700 }}>Open the preview in a new tab</a> (first {pages} pages only).
      </p>
    </div>}
  </div>;
}
