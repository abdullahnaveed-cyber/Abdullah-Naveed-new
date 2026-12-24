"use client";
import { useState, type FormEvent } from "react";
export function ResourceGate({ id, title, gated }: { id: string; title: string; gated: boolean }) {
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(""); const [url, setUrl] = useState("");
  if (!gated) return <a href={`/api/resources/file?id=${encodeURIComponent(id)}`} className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-ink hover:bg-brand-dark hover:text-white">Download free</a>;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return; setBusy(true); setMsg("");
    const f = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/resources/download", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, name: f.get("name"), email: f.get("email"), phone: f.get("phone"), website: f.get("website") }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setUrl(data.downloadUrl); setMsg(data.message || "Your download is starting now.");
      // Auto-download the watermarked copy immediately on screen; the
      // button below remains as a fallback if the browser blocks it.
      if (data.downloadUrl) { const a = document.createElement("a"); a.href = data.downloadUrl; a.download = ""; document.body.appendChild(a); a.click(); a.remove(); }
    } catch (err) { setMsg(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }
  if (url) return <div className="space-y-3"><p role="status" className="text-sm font-medium">{msg}</p><a href={url} className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-ink hover:bg-brand-dark hover:text-white">Download {title} again</a></div>;
  const field = "w-full rounded-card border border-line bg-white px-4 py-3 text-sm text-ink";
  return <form onSubmit={submit} className="grid gap-3">
    <input name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Your name *" aria-label="Your name" className={field} />
    <input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="Email address *" aria-label="Email address" className={field} />
    <input name="phone" type="tel" maxLength={32} autoComplete="tel" placeholder="WhatsApp number (optional)" aria-label="WhatsApp number" className={field} />
    <span className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></span>
    <button disabled={busy} className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-ink hover:bg-brand-dark hover:text-white disabled:opacity-60">{busy ? "Preparing…" : "Download free now"}</button>
    {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
  </form>;
}
