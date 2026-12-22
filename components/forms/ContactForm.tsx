"use client";
import { SiteText } from "@/components/edit/SiteText";
import { useRef, useState, type FormEvent } from "react";
import { send, type Status } from "./send";
import { Honeypot } from "./Honeypot";

const topics = ["Consulting", "Training", "Hiring", "Start a Project", "Event Invitation", "Other"];
const field = "w-full rounded-card border border-line bg-white px-4 py-3 text-sm";

export function ContactForm({ defaultTopic }: { defaultTopic: string }) {
  const submitting = useRef(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    const f = new FormData(e.currentTarget);
    setStatus("sending"); setError("");
    try {
      await send({
        source: "contact",
        name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""),
        topic: String(f.get("topic") ?? ""), message: String(f.get("message") ?? ""),
        website: String(f.get("website") ?? ""),
      });
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong."); setStatus("error");
    } finally { submitting.current = false; }
  }

  if (status === "done") {
    return <p role="status" className="rounded-card bg-white p-6 text-sm"><SiteText name="copy_contact_contact_form_thanks_your_message_is_sent_i_ll_reply_by_email" /></p>;
  }
  return (
    <form onSubmit={onSubmit} aria-busy={status === "sending"} className="relative space-y-4 rounded-panel border border-line bg-card p-4 sm:p-6 md:p-8">
      <Honeypot />
      <div>
        <label htmlFor="c-name" className="mb-1 block text-sm font-medium"><SiteText name="copy_contact_contact_form_name" /> <span aria-hidden="true" className="text-brand-dark">*</span></label>
        <input id="c-name" name="name" required placeholder="Your full name" minLength={2} maxLength={80} autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor="c-email" className="mb-1 block text-sm font-medium"><SiteText name="copy_contact_contact_form_email" /> <span aria-hidden="true" className="text-brand-dark">*</span></label>
        <input id="c-email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" className={field} />
      </div>
      <div>
        <label htmlFor="c-topic" className="mb-1 block text-sm font-medium"><SiteText name="copy_contact_contact_form_what_is_this_about" /></label>
        <select id="c-topic" name="topic" defaultValue={defaultTopic} className={field}>
          {topics.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="c-message" className="mb-1 block text-sm font-medium"><SiteText name="copy_contact_contact_form_message" /> <span aria-hidden="true" className="text-brand-dark">*</span></label>
        <textarea id="c-message" name="message" required placeholder="How can I help?" minLength={10} maxLength={2000} rows={5} className={field} />
      </div>
      <button type="submit" disabled={status === "sending"} data-cta="contact-submit" className="min-h-11 w-full rounded-full bg-brand px-6 py-3 sm:w-auto text-sm font-medium text-ink hover:bg-brand-dark hover:text-white disabled:opacity-60">
        {status === "sending" ? "Sending…" : <SiteText name="copy_contact_contact_form_send_message" />}
      </button>
      <p aria-live="polite" className="min-h-5 text-sm text-red-700">{status === "error" ? error : status === "sending" ? "Sending…" : ""}</p>
    </form>
  );
}