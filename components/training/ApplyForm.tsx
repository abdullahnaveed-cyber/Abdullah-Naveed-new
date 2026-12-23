"use client";
import { useId, useRef, useState, type FormEvent } from "react";
import { Honeypot } from "@/components/forms/Honeypot";
export type ApplyCourse = { slug: string; title: string; nextBatch?: string; mode?: string; feeLabel?: string };
const field = "w-full min-w-0 rounded-card border border-line bg-white px-4 py-3 text-base text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-dark";
const labelCls = "grid min-w-0 gap-1.5 text-sm font-medium";
const SECTIONS = ["Course", "Personal info", "Education", "Preferences", "Photo & declaration"];

// Admission form in the style of institute admission forms (multi-section,
// step indicator, declaration, reference number) with this site's own design.
export function ApplyForm({ courses, initialCourse = "" }: { courses: ApplyCourse[]; initialCourse?: string }) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [slug, setSlug] = useState(courses.some(c => c.slug === initialCourse) ? initialCourse : "");
  const [step, setStep] = useState(0);
  const [photoPreview, setPhotoPreview] = useState("");
  const [sending, setSending] = useState(false), [error, setError] = useState("");
  const [receipt, setReceipt] = useState<{ reference: string; courseTitle: string } | null>(null);
  const locked = useRef(false);
  const course = courses.find(c => c.slug === slug);

  function sectionValid(i: number): boolean {
    const form = formRef.current; if (!form) return true;
    if (i === 0 && !course) { setError("Please select a course."); return false; }
    const section = form.querySelectorAll("fieldset")[i];
    const controls = section ? Array.from(section.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input,select,textarea")) : [];
    for (const c of controls) {
      if (!c.checkValidity()) { c.reportValidity(); return false; }
    }
    setError(""); return true;
  }
  function next() { if (sectionValid(step)) setStep(s => Math.min(SECTIONS.length - 1, s + 1)); }
  function back() { setError(""); setStep(s => Math.max(0, s - 1)); }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (locked.current) return;
    for (let i = 0; i < SECTIONS.length; i++) {
      if (!sectionValid(i)) { setStep(i); return; }
    }
    const data = new FormData(e.currentTarget);
    const photo = data.get("photo");
    if (photo instanceof File && photo.size > 0) {
      if (photo.size > 3 * 1024 * 1024) { setStep(SECTIONS.length - 1); setError(`Photo ${(photo.size / 1024 / 1024).toFixed(1)} MB hai — max 3 MB ho sakti hai. Choti photo choose karo ya photo hata kar submit karo.`); return; }
      if (!/^image\/(jpeg|png|webp)$/.test(photo.type)) { setStep(SECTIONS.length - 1); setError("Photo sirf JPG, PNG ya WebP ho sakti hai."); return; }
    }
    data.set("courseSlug", slug);
    locked.current = true; setSending(true); setError("");
    try {
      const res = await fetch("/api/apply", { method: "POST", body: data });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.ok !== true) throw new Error(out.error ?? (res.status === 413 ? "Photo bohat bari hai — max 3 MB ki photo choose karo." : "Unable to submit your application. Please try again."));
      setReceipt({ reference: out.reference || "", courseTitle: out.courseTitle || course?.title || "" });
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to submit your application. Please try again."); }
    finally { locked.current = false; setSending(false); }
  }
  if (receipt) return <div role="status" className="space-y-4 rounded-card bg-page p-6">
    <h3 className="text-xl font-semibold">Application received</h3>
    {receipt.reference && <p className="rounded-card bg-brand/15 px-4 py-3 font-bold">Application reference: {receipt.reference}</p>}
    <p className="text-muted">Thank you for applying for {receipt.courseTitle}. Please save your reference number. Your application is saved — Abdullah Naveed will contact you with admission details and next steps. Your admission is not confirmed yet.</p>
    <a className="inline-flex min-h-12 items-center rounded-full bg-brand px-6 py-3 text-sm font-bold text-[#171717] hover:bg-brand-dark hover:text-white" target="_blank" rel="noopener noreferrer"
      href={`https://wa.me/923455322869?text=${encodeURIComponent(`Assalam o Alaikum, I just applied for ${receipt.courseTitle} on your website. My application reference is ${receipt.reference}.`)}`}>Confirm on WhatsApp</a>
  </div>;
  if (!courses.length) return <div className="space-y-3 rounded-card bg-page p-6"><h3 className="font-semibold">Admissions are currently closed</h3>
    <p className="text-sm text-muted">No course is open for applications right now. Please contact us for future availability.</p>
    <a href="/contact?topic=training#message" className="font-medium underline underline-offset-4">Contact about training</a></div>;

  const stepBtn = "min-h-12 rounded-full px-6 py-3 text-sm font-bold disabled:opacity-60";
  return <form ref={formRef} onSubmit={submit} className="relative grid min-w-0 gap-5" aria-busy={sending} noValidate>
    <Honeypot />
    <div>
      <ol className="flex flex-wrap gap-2" aria-label="Admission form sections">
        {SECTIONS.map((s, i) => <li key={s}>
          <button type="button" onClick={() => { if (i < step || sectionValid(step)) setStep(i); }} aria-current={i === step ? "step" : undefined}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold ${i === step ? "bg-brand text-[#171717]" : i < step ? "bg-brand/20 text-ink" : "bg-page text-muted"}`}>
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#171717] text-[11px] text-white">{i + 1}</span>{s}
          </button></li>)}
      </ol>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-page" aria-hidden="true">
        <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${((step + 1) / SECTIONS.length) * 100}%` }} />
      </div>
      <p className="mt-2 text-xs font-medium text-muted">Section {step + 1} of {SECTIONS.length}: {SECTIONS[step]}</p>
    </div>

    <fieldset className={step === 0 ? "grid gap-4" : "hidden"}>
      <legend className="mb-1 text-base font-bold">1. Course selection</legend>
      <label htmlFor={id + "-course"} className={labelCls}>Select course *
        <select id={id + "-course"} name="course" className={field} value={slug} onChange={e => setSlug(e.target.value)} disabled={sending} required>
          <option value="">Choose a course</option>
          {courses.map(c => <option key={c.slug} value={c.slug}>{c.title}{c.nextBatch ? ` — next batch ${c.nextBatch}` : ""}</option>)}
        </select></label>
      {course && <div className="grid gap-1 rounded-card bg-brand/10 px-4 py-3 text-sm">
        {course.nextBatch && <p>Next batch: <strong>{course.nextBatch}</strong></p>}
        {course.mode && <p>Mode: <strong>{course.mode}</strong></p>}
        <p>Fee: <strong>{course.feeLabel || "ask on enquiry"}</strong></p>
      </div>}
    </fieldset>

    <fieldset className={step === 1 ? "grid gap-4" : "hidden"}>
      <legend className="mb-1 text-base font-bold">2. Personal information</legend>
      <label htmlFor={id + "-name"} className={labelCls}>Full name *
        <input id={id + "-name"} name="name" className={field} autoComplete="name" minLength={2} maxLength={80} required /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label htmlFor={id + "-father"} className={labelCls}>Father / guardian name (optional)
          <input id={id + "-father"} name="fatherName" className={field} maxLength={80} /></label>
        <label htmlFor={id + "-cnic"} className={labelCls}>CNIC (optional)
          <input id={id + "-cnic"} name="cnic" className={field} inputMode="numeric" maxLength={20} placeholder="xxxxx-xxxxxxx-x" /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label htmlFor={id + "-email"} className={labelCls}>Email address *
          <input id={id + "-email"} name="email" type="email" className={field} autoComplete="email" maxLength={120} required /></label>
        <label htmlFor={id + "-phone"} className={labelCls}>WhatsApp number *
          <input id={id + "-phone"} name="phone" type="tel" className={field} autoComplete="tel" maxLength={32} placeholder="03XX XXXXXXX" required /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label htmlFor={id + "-city"} className={labelCls}>City *
          <input id={id + "-city"} name="city" className={field} autoComplete="address-level2" maxLength={60} required /></label>
        <label htmlFor={id + "-address"} className={labelCls}>Address (optional)
          <input id={id + "-address"} name="address" className={field} autoComplete="street-address" maxLength={300} /></label>
      </div>
    </fieldset>

    <fieldset className={step === 2 ? "grid gap-4" : "hidden"}>
      <legend className="mb-1 text-base font-bold">3. Education</legend>
      <label htmlFor={id + "-qual"} className={labelCls}>Last qualification *
        <select id={id + "-qual"} name="qualification" className={field} required defaultValue="">
          <option value="" disabled>Choose qualification</option>
          <option>Matric</option><option>Intermediate</option><option>Bachelor</option><option>Master</option><option>Diploma / Certificate</option><option>Other</option>
        </select></label>
      <label htmlFor={id + "-institute"} className={labelCls}>Institute / university (optional)
        <input id={id + "-institute"} name="institute" className={field} maxLength={120} /></label>
      <label htmlFor={id + "-level"} className={labelCls}>Your level in this skill *
        <select id={id + "-level"} name="level" className={field} required defaultValue="">
          <option value="" disabled>Choose your level</option><option>Beginner</option><option>Some experience</option><option>Already working</option><option>Student</option>
        </select></label>
    </fieldset>

    <fieldset className={step === 3 ? "grid gap-4" : "hidden"}>
      <legend className="mb-1 text-base font-bold">4. Course preferences</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <label htmlFor={id + "-mode"} className={labelCls}>Preferred mode *
          <select id={id + "-mode"} name="mode" className={field} required defaultValue="">
            <option value="" disabled>Choose mode</option><option>Online</option><option>In-person</option><option>Either</option>
          </select></label>
        <label htmlFor={id + "-timing"} className={labelCls}>Preferred timing *
          <select id={id + "-timing"} name="timing" className={field} required defaultValue="">
            <option value="" disabled>Choose timing</option><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Weekend</option><option>Flexible</option>
          </select></label>
      </div>
      <label htmlFor={id + "-message"} className={labelCls}>Anything we should know? (optional)
        <textarea id={id + "-message"} name="message" className={field} rows={3} maxLength={1000} /></label>
    </fieldset>

    <fieldset className={step === 4 ? "grid gap-4" : "hidden"}>
      <legend className="mb-1 text-base font-bold">5. Photo &amp; declaration</legend>
      <label htmlFor={id + "-photo"} className={labelCls}>Your photo (optional, JPG/PNG/WebP, max 3 MB)
        <input id={id + "-photo"} name="photo" type="file" accept="image/jpeg,image/png,image/webp" className={field}
          onChange={e => { const f = e.target.files?.[0]; setPhotoPreview(f ? URL.createObjectURL(f) : ""); }} /></label>
      {photoPreview && <img src={photoPreview} alt="Your uploaded photo preview" className="h-28 w-28 rounded-card object-cover" />}
      <label className="flex items-start gap-3 rounded-card bg-page p-4 text-sm leading-relaxed">
        <input type="checkbox" name="declaration" value="yes" required className="mt-1 h-5 w-5 flex-none accent-[#cc991d]" />
        <span>I declare that the information given in this admission form is correct. I understand admission is confirmed only after I am contacted with batch details and I confirm my seat. *</span>
      </label>
      <p className="text-xs leading-relaxed text-muted">Your details will be used to contact you about admission. <a href="/privacy" className="underline underline-offset-2">Privacy policy</a>.</p>
    </fieldset>

    {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
    <div className="flex flex-wrap gap-3">
      {step > 0 && <button type="button" onClick={back} disabled={sending} className={`${stepBtn} border border-line bg-white text-ink`}>Back</button>}
      {step < SECTIONS.length - 1
        ? <button type="button" onClick={next} className={`${stepBtn} bg-brand text-[#171717] hover:bg-brand-dark hover:text-white`}>Continue</button>
        : <button type="submit" disabled={sending} className={`${stepBtn} bg-brand text-[#171717] hover:bg-brand-dark hover:text-white`}>{sending ? "Submitting…" : "Submit admission form"}</button>}
    </div>
  </form>;
}
