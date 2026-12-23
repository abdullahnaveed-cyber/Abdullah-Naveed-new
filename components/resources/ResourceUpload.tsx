"use client";
import { useState } from "react";
import { uploadFileChunked } from "@/components/admin/chunkedUpload";

// Chunked upload (1.5 MB slices) so resource PDFs above the ~4.5 MB Vercel
// request limit / 3 MB action limit upload instead of failing.
export function ResourceUpload({ id }: { id: string }) {
  const [msg, setMsg] = useState("");
  const [percent, setPercent] = useState<number | null>(null);
  async function upload(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setMsg("Sirf PDF file choose karo."); return;
    }
    setPercent(0); setMsg(`Uploading… (${(file.size / 1024 / 1024).toFixed(1)} MB)`);
    try {
      await uploadFileChunked(file, { target: "resource", resourceId: id }, setPercent);
      setMsg("Uploaded. Refresh to see the saved path.");
    } catch (e) {
      setMsg(`Upload failed: ${e instanceof Error ? e.message : "network error"}`);
    } finally { setPercent(null); }
  }
  return <label className="grid gap-1 text-sm font-semibold">Resource PDF
    <input type="file" accept="application/pdf" onChange={e => upload(e.target.files?.[0])} className="text-sm" />
    {percent !== null && <progress value={percent} max={100} aria-label="Upload progress" className="w-full" />}
    {msg && <span role="status" className="text-xs font-normal">{msg}{percent !== null ? ` ${percent}%` : ""}</span>}
  </label>;
}
