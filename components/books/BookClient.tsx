"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import styles from "@/app/books/books.module.css";
import { uploadFileChunked } from "@/components/admin/chunkedUpload";

export function CopyNumber({ number }: { number: string }) {
  const [copied, setCopied] = useState(false);
  return <button type="button" className={styles.copyBtn} onClick={async () => {
    try { await navigator.clipboard.writeText(number.replace(/-/g, "")); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable */ }
  }}>{copied ? "Copied" : "Copy number"}</button>;
}

export function PaymentRequestForm({ bookId, bookTitle }: { bookId: string; bookTitle: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setState("sending");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/books/payment-request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookId, name: fd.get("name"), contact: fd.get("contact"), method: fd.get("method"), reference: fd.get("reference"), note: fd.get("note") }) }).catch(() => null);
    setState(res?.ok ? "done" : "error");
  }
  if (state === "done") return <p className={styles.success} role="status">Payment request received for “{bookTitle}”. After verification, Abdullah Naveed will share your reader login himself. Please keep your transaction ID safe.</p>;
  return <form className={styles.form} onSubmit={submit}>
    <label>Your name *<input name="name" required autoComplete="name" placeholder="Full name (this name appears on your licensed copy)" /></label>
    <label>Mobile / WhatsApp *<input name="contact" required autoComplete="tel" placeholder="03xx-xxxxxxx" /></label>
    <label>Paid via *<select name="method" required defaultValue="Sadapay"><option>Sadapay</option><option>Nayapay</option><option>JazzCash</option><option>Card</option></select></label>
    <label>Transaction / reference ID *<input name="reference" required placeholder="Transaction ID from your payment app" /></label>
    <label>Note (optional)<textarea name="note" rows={2} placeholder="Anything we should know?" /></label>
    {state === "error" && <p className={styles.error} role="alert">Could not send. Please check the details and try again.</p>}
    <button className={styles.primary} disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Submit payment request"}</button>
  </form>;
}

export function ReaderLoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/books/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ loginId: fd.get("loginId"), password: fd.get("password") }) }).catch(() => null);
    setBusy(false);
    if (res?.ok) { router.push("/books/my"); router.refresh(); }
    else setError("Login ID or password is incorrect. Your login is given by Abdullah Naveed — there is no self-registration.");
  }
  return <form className={styles.form} onSubmit={submit}>
    <label>Login ID *<input name="loginId" required autoComplete="username" placeholder="Login ID given to you" /></label>
    <label>Password *<span className={styles.passwordWrap}><input name="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" placeholder="Password given to you" /><button type="button" className={styles.showBtn} onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button></span></label>
    {error && <p className={styles.loginError} role="alert">{error}</p>}
    <button className={styles.primary} disabled={busy}>{busy ? "Signing in…" : "Sign in to my books"}</button>
  </form>;
}

export function LogoutButton() {
  const router = useRouter();
  return <button type="button" className={styles.secondary} onClick={async () => { await fetch("/api/books/logout", { method: "POST" }).catch(() => null); router.push("/books"); router.refresh(); }}>Sign out</button>;
}

// Deterrents only: no download UI, right-click and save/print shortcuts are
// blocked, and the watermark names the licensed reader. Screenshots and
// screen recording cannot be stopped by any website — the watermark is the
// real protection.
export function ReaderShell({ bookId, title, readerName }: { bookId: string; title: string; readerName: string }) {
  useEffect(() => {
    const block = (e: Event) => e.preventDefault();
    const keys = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && ["s", "p"].includes(e.key.toLowerCase())) e.preventDefault(); };
    document.addEventListener("contextmenu", block);
    document.addEventListener("keydown", keys);
    return () => { document.removeEventListener("contextmenu", block); document.removeEventListener("keydown", keys); };
  }, []);
  const mark = `© Abdullah Naveed · Licensed to ${readerName} — do not share`;
  return <div className={styles.readerWrap}>
    <iframe className={styles.readerFrame} title={`Read ${title}`} src={`/api/books/${encodeURIComponent(bookId)}/file#toolbar=0&navpanes=0&scrollbar=1`} />
    <div className={styles.watermark} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <span key={i}>{mark}</span>)}</div>
  </div>;
}

export function AdminBookUpload({ bookId }: { bookId: string }) {
  const [msg, setMsg] = useState("");
  const [percent, setPercent] = useState<number | null>(null);
  async function upload(kind: "pdf" | "previewPdf" | "cover", file: File | undefined) {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024 && kind !== "cover") { /* server enforces provider cap with a clear message */ }
    setPercent(0); setMsg(`Uploading ${kind} (${(file.size / 1024 / 1024).toFixed(1)} MB)…`);
    try {
      await uploadFileChunked(file, { target: "book", bookId, kind }, setPercent);
      setMsg(`${kind} uploaded. Refresh to see the saved path.`);
    } catch (e) {
      setMsg(`Upload failed: ${e instanceof Error ? e.message : "network error"}`);
    } finally { setPercent(null); }
  }
  return <div className={styles.form}>
    <label>Book PDF (private, full book)<input type="file" accept="application/pdf" onChange={(e) => upload("pdf", e.target.files?.[0])} /></label>
    <label>Preview PDF (only the free pages/prompts)<input type="file" accept="application/pdf" onChange={(e) => upload("previewPdf", e.target.files?.[0])} /></label>
    <label>Cover image<input type="file" accept="image/*" onChange={(e) => upload("cover", e.target.files?.[0])} /></label>
    {percent !== null && <progress value={percent} max={100} aria-label="Upload progress" className="w-full" />}
    {msg && <p className={styles.note} role="status">{msg}</p>}
  </div>;
}

// Save-book form wrapper (2026-12-24 fix): metadata saves via JSON API and
// files upload in 1.5 MB chunks, so an 8 MB PDF never rides inside a Server
// Action body (3 MB limit) or a single Vercel request (~4.5 MB limit) —
// that combination crashed Save book into "Something went wrong".
// Every failure shows a specific inline banner; inputs are preserved.
export function BookSaveForm({ children, className, testMode }: { children: ReactNode; className?: string; testMode: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [percent, setPercent] = useState<number | null>(null);
  const [error, setError] = useState("");
  const locked = useRef(false);
  const maxBytes = (testMode ? 10 : 60) * 1024 * 1024;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (locked.current) return;
    const fd = new FormData(e.currentTarget);
    const files: Array<{ field: string; kind: "pdf" | "previewPdf" | "cover"; label: string; file: File }> = [];
    for (const [field, kind, label] of [["pdfFile", "pdf", "Full book PDF"], ["previewPdfFile", "previewPdf", "Preview PDF"], ["coverFile", "cover", "Cover image"]] as const) {
      const file = fd.get(field);
      if (!(file instanceof File) || file.size === 0) continue;
      if (file.size > maxBytes) {
        setError(`${label} is ${(file.size / 1024 / 1024).toFixed(1)} MB — ${testMode ? "test mode allows a maximum of 10 MB per file. Use a smaller PDF, or set up Supabase for large books." : "the maximum is 60 MB."}`);
        return;
      }
      if (kind !== "cover" && file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        setError(`${label}: choose a PDF file only.`); return;
      }
      if (kind === "cover" && !file.type.startsWith("image/")) {
        setError("Cover image: choose an image file only (JPG/PNG/WebP)."); return;
      }
      files.push({ field, kind, label, file });
    }
    locked.current = true; setBusy(true); setError(""); setStatus("Saving the book…");
    try {
      const res = await fetch("/api/admin/books/save", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: fd.get("id"), title: fd.get("title"), description: fd.get("description"),
          pricePkr: fd.get("pricePkr"), previewPages: fd.get("previewPages"),
          previewText: fd.get("previewText"), order: fd.get("order"),
          isFree: fd.get("isFree") === "on", published: fd.get("published") === "on",
          slug: fd.get("slug"), seoTitle: fd.get("seoTitle"), seoDescription: fd.get("seoDescription"), ogImage: fd.get("ogImage"),
        }),
      }).catch(() => null);
      const data = await res?.json().catch(() => ({}));
      if (!res?.ok || !data?.id) throw new Error(data?.error || `Saving the book failed (${res?.status ?? "network"}). Please try again.`);
      const bookId = String(data.id);
      for (const { kind, label, file } of files) {
        setStatus(`Uploading ${label} (${(file.size / 1024 / 1024).toFixed(1)} MB)… do not close this page.`);
        setPercent(0);
        try {
          await uploadFileChunked(file, { target: "book", bookId, kind }, setPercent);
        } catch (err) {
          setPercent(null);
          setError(`The book was saved, but the ${label} upload failed: ${err instanceof Error ? err.message : "network error"} — choose the file again and press Save. The book was not deleted.`);
          router.refresh();
          return;
        }
      }
      setPercent(null); setStatus("Done — the book and its files are saved.");
      router.push(`/admin/books?saved=${encodeURIComponent(bookId)}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed. Please try again.");
    } finally { locked.current = false; setBusy(false); }
  }

  return <form onSubmit={submit} className={`${className ?? ""} ${busy ? "opacity-90 [&_button]:pointer-events-none" : ""}`} aria-busy={busy}>
    {children}
    {(status || error) && <div className="md:col-span-2">
      {error && <p role="alert" className="rounded-xl border border-[#f3c2bf] bg-[#fdeceb] p-3 text-sm font-semibold text-[#8c1d18]">{error}</p>}
      {!error && status && <p role="status" className="rounded-xl border border-[#f0dfae] bg-[#fff8e1] p-3 text-sm font-semibold text-[#6b5205]">{status}{percent !== null ? ` ${percent}%` : ""}</p>}
      {percent !== null && <progress value={percent} max={100} aria-label="Upload progress" className="mt-2 w-full" />}
    </div>}
    {busy && <p className="text-xs text-[#5d6573] md:col-span-2">Upload in progress — do not press Save again and do not close this page.</p>}
  </form>;
}

// Upload fields inside the Add/edit book form (2026-12-23): visible BEFORE
// saving, so title + PDF + Save is one action. Shows chosen file name/size
// and current uploaded status when editing.
export function BookFileFields({ hasPdf, hasPreviewPdf, hasCover, testMode }: { hasPdf: boolean; hasPreviewPdf: boolean; hasCover: boolean; testMode: boolean }) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const field = (name: string, title: string, hint: string, accept: string, current: boolean) => (
    <label key={name} className="grid gap-1 rounded-xl border border-dashed border-[#c9b98a] bg-[#fffdf5] p-3 text-sm font-semibold">
      <span>{title} {current && <span className="ml-1 rounded-full bg-[#e2f2e4] px-2 py-0.5 text-[11px] font-bold text-[#1c6b2a]">Already uploaded — choose a file to replace</span>}</span>
      <input type="file" name={name} accept={accept} className="text-sm font-normal"
        onChange={(e) => { const f = e.target.files?.[0]; setPicked((p) => ({ ...p, [name]: f ? `${f.name} (${(f.size / 1024 / 1024).toFixed(2)} MB)` : "" })); }} />
      {picked[name] ? <span className="text-xs font-semibold text-[#1c6b2a]">Selected: {picked[name]} — it will upload when you press Save book.</span>
        : <span className="text-xs font-normal text-[#5d6573]">{hint}</span>}
    </label>
  );
  return <fieldset className="grid gap-3 md:col-span-2">
    <legend className="mb-1 text-base font-bold">Book files — upload here</legend>
    <p className="text-xs text-[#5d6573]">Enter the title/price, choose the PDF, then press <strong>Save book</strong> — the book and its files save in one action.{testMode ? " Test mode: maximum 10 MB per file." : ""}</p>
    <div className="grid gap-3 md:grid-cols-3">
      {field("pdfFile", "📕 Full book PDF", "The full book PDF (private, never downloadable).", "application/pdf", hasPdf)}
      {field("previewPdfFile", "👀 Preview PDF (optional)", "Free pages only. If not provided, the first 5 pages of the full PDF become the preview automatically.", "application/pdf", hasPreviewPdf)}
      {field("coverFile", "🖼️ Cover image (optional)", "If not provided, a cover is generated automatically from the first PDF page.", "image/*", hasCover)}
    </div>
  </fieldset>;
}
