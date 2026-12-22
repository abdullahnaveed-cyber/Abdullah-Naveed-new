"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import styles from "@/app/books/books.module.css";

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
  async function upload(kind: string, file: File | undefined) {
    if (!file) return; setMsg(`Uploading ${kind}…`);
    const fd = new FormData(); fd.set("bookId", bookId); fd.set("kind", kind); fd.set("file", file);
    const res = await fetch("/api/admin/books/upload", { method: "POST", body: fd }).catch(() => null);
    setMsg(res?.ok ? `${kind} uploaded. Refresh to see the saved path.` : `Upload failed (${res?.status ?? "network"}). Check Supabase book storage setup (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY, private "books" bucket) — see BOOKS-MODULE-GUIDE.md.`);
  }
  return <div className={styles.form}>
    <label>Book PDF (private, full book)<input type="file" accept="application/pdf" onChange={(e) => upload("pdf", e.target.files?.[0])} /></label>
    <label>Preview PDF (only the free pages/prompts)<input type="file" accept="application/pdf" onChange={(e) => upload("previewPdf", e.target.files?.[0])} /></label>
    <label>Cover image<input type="file" accept="image/*" onChange={(e) => upload("cover", e.target.files?.[0])} /></label>
    {msg && <p className={styles.note} role="status">{msg}</p>}
  </div>;
}
