"use client";
import { useState, type FormEvent } from "react";
// Email capture for empty Blog/Activities: subscribes via the real newsletter
// API (consent required), so visitors hear when content is published.
export function NotifyCapture({ label }: { label: string }) {
  const [message, setMessage] = useState(""), [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return;
    const form = new FormData(e.currentTarget); setBusy(true); setMessage("");
    try {
      const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "subscribe", email: form.get("email"), consent: form.get("consent") === "on" }) });
      const data = await res.json().catch(() => ({}));
      setMessage(String(data.message || data.error || "Please try again."));
      if (res.ok) e.currentTarget.reset();
    } catch { setMessage("Request unavailable. Please try again."); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="mx-auto grid w-full max-w-md gap-3 text-left">
      <label className="grid gap-1 text-sm font-semibold">{label}
        <input name="email" type="email" required maxLength={120} autoComplete="email" placeholder="you@example.com" className="min-h-11 rounded-lg border border-ink/20 bg-card px-3 py-2 text-sm font-normal" />
      </label>
      <label className="flex items-start gap-2 text-xs leading-relaxed text-muted">
        <input name="consent" type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0" />
        <span>Email me when new content is published. I can unsubscribe at any time.</span>
      </label>
      <button disabled={busy} className="min-h-11 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-ink hover:bg-brand-dark hover:text-white disabled:opacity-60">{busy ? "Saving…" : "Notify me"}</button>
      {message && <p role="status" className="text-sm">{message}</p>}
    </form>
  );
}
