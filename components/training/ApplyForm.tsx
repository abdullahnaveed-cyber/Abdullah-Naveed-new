"use client";
import { useId, useRef, useState, type FormEvent } from "react";
import { Honeypot } from "@/components/forms/Honeypot";
import { send } from "@/components/forms/send";
export type ApplyCourse = { slug: string; title: string; nextBatch?: string; mode?: string };
const field = "w-full min-w-0 rounded-card border border-line bg-white px-4 py-3 text-base text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dark";
export function ApplyForm({ courses, initialCourse = "" }: { courses: ApplyCourse[]; initialCourse?: string }) {
  const id = useId();
  const [slug, setSlug] = useState(courses.some(c => c.slug === initialCourse) ? initialCourse : "");
  const [sending, setSending] = useState(false), [error, setError] = useState(""), [receipt, setReceipt] = useState("");
  const locked = useRef(false);
  const course = courses.find(c => c.slug === slug);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (locked.current) return;
    if (!course) { setError("Please select a course."); return; }
    const data = new FormData(e.currentTarget); locked.current = true; setSending(true); setError("");
    try {
      await send({ source: "course", intent: "enrollment", courseSlug: course.slug, topic: "Apply",
        name: String(data.get("name") ?? ""), email: String(data.get("email") ?? ""), phone: String(data.get("phone") ?? ""),
        city: String(data.get("city") ?? ""), level: String(data.get("level") ?? ""),
        message: String(data.get("message") ?? ""), website: String(data.get("website") ?? "") });
      setReceipt(course.title);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to submit your application. Please try again."); }
    finally { locked.current = false; setSending(false); }
  }
  if (receipt) return <div role="status" className="space-y-4 rounded-card bg-page p-6">
    <h3 className="text-xl font-semibold">Application received</h3>
    <p className="text-muted">Thank you for applying for {receipt}. Your application is saved — Abdullah Naveed will contact you with admission details and next steps. Your admission is not confirmed yet.</p>
    <a className="inline-flex min-h-12 items-center rounded-full bg-brand px-6 py-3 text-sm font-bold text-[#171717] hover:bg-brand-dark hover:text-white" target="_blank" rel="noopener noreferrer"
      href={`https://wa.me/923455322869?text=${encodeURIComponent(`Assalam o Alaikum, I just applied for ${receipt} on your website.`)}`}>Confirm on WhatsApp</a>
  </div>;
  if (!courses.length) return <div className="space-y-3 rounded-card bg-page p-6"><h3 className="font-semibold">Admissions are currently closed</h3>
    <p className="text-sm text-muted">No course is open for applications right now. Please contact us for future availability.</p>
    <a href="/contact?topic=training#message" className="font-medium underline underline-offset-4">Contact about training</a></div>;
  return <form onSubmit={submit} className="relative grid min-w-0 gap-4" aria-busy={sending}>
    <Honeypot />
    <label htmlFor={id + "-course"} className="grid min-w-0 gap-1.5 text-sm font-medium">Select course *
      <select id={id + "-course"} name="course" className={field} value={slug} onChange={e => setSlug(e.target.value)} disabled={sending} required>
        <option value="">Choose a course</option>
        {courses.map(c => <option key={c.slug} value={c.slug}>{c.title}{c.nextBatch ? ` — next batch ${c.nextBatch}` : ""}</option>)}
      </select></label>
    {course && (course.nextBatch || course.mode) && <p className="rounded-card bg-brand/10 px-4 py-3 text-sm">{course.nextBatch && <>Next batch: <strong>{course.nextBatch}</strong></>}{course.nextBatch && course.mode ? " · " : ""}{course.mode && <>Mode: <strong>{course.mode}</strong></>}</p>}
    <label htmlFor={id + "-name"} className="grid min-w-0 gap-1.5 text-sm font-medium">Full name *
      <input id={id + "-name"} name="name" className={field} autoComplete="name" minLength={2} maxLength={80} required /></label>
    <div className="grid min-w-0 gap-4 sm:grid-cols-2">
      <label htmlFor={id + "-email"} className="grid min-w-0 gap-1.5 text-sm font-medium">Email address *
        <input id={id + "-email"} name="email" type="email" className={field} autoComplete="email" maxLength={120} required /></label>
      <label htmlFor={id + "-phone"} className="grid min-w-0 gap-1.5 text-sm font-medium">WhatsApp number *
        <input id={id + "-phone"} name="phone" type="tel" className={field} autoComplete="tel" maxLength={32} placeholder="03XX XXXXXXX" required /></label>
    </div>
    <div className="grid min-w-0 gap-4 sm:grid-cols-2">
      <label htmlFor={id + "-city"} className="grid min-w-0 gap-1.5 text-sm font-medium">City *
        <input id={id + "-city"} name="city" className={field} autoComplete="address-level2" maxLength={60} required /></label>
      <label htmlFor={id + "-level"} className="grid min-w-0 gap-1.5 text-sm font-medium">Your level *
        <select id={id + "-level"} name="level" className={field} required defaultValue="">
          <option value="" disabled>Choose your level</option><option>Beginner</option><option>Some experience</option><option>Already working</option><option>Student</option>
        </select></label>
    </div>
    <label htmlFor={id + "-message"} className="grid min-w-0 gap-1.5 text-sm font-medium">Anything we should know? (optional)
      <textarea id={id + "-message"} name="message" className={field} rows={3} maxLength={1000} /></label>
    <p className="text-xs leading-relaxed text-muted">Your details will be used to contact you about admission. <a href="/privacy" className="underline underline-offset-2">Privacy policy</a>.</p>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <button type="submit" disabled={sending} className="min-h-12 rounded-full bg-brand px-6 py-3 text-sm font-bold text-[#171717] hover:bg-brand-dark hover:text-white disabled:opacity-60">{sending ? "Submitting…" : "Submit application"}</button>
  </form>;
}
