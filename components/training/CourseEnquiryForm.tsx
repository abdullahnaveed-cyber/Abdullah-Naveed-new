"use client";

import { useId, useState, type FormEvent } from "react";
import { Honeypot } from "@/components/forms/Honeypot";
import { send, type Status } from "@/components/forms/send";

type Props = { course: { slug: string; title: string } };
const field = "w-full rounded-card border border-line bg-white px-4 py-3 text-sm";

export function CourseEnquiryForm({ course }: Props) {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus("sending");
    setError("");
    try {
      await send({
        source: "course",
        name: String(form.get("name") ?? ""),
        phone: String(form.get("phone") ?? ""),
        courseSlug: course.slug,
        website: String(form.get("website") ?? ""),
      });
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div role="status" className="space-y-3 rounded-card bg-white p-5 text-sm">
        <p className="font-semibold">Thank you! Your enquiry has been received.</p>
        <p className="text-muted">We will contact you about {course.title}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative space-y-4">
      <Honeypot />
      <div>
        <label htmlFor={id + "-course"} className="mb-1 block text-sm font-medium">Selected course</label>
        <input id={id + "-course"} value={course.title} readOnly className={field + " bg-page text-muted"} />
      </div>
      <div>
        <label htmlFor={id + "-name"} className="mb-1 block text-sm font-medium">Your name</label>
        <input id={id + "-name"} name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor={id + "-phone"} className="mb-1 block text-sm font-medium">WhatsApp number</label>
        <input id={id + "-phone"} name="phone" type="tel" required maxLength={32} autoComplete="tel" placeholder="03XX XXXXXXX" className={field} />
      </div>
      <p className="text-xs leading-relaxed text-muted">We will use these details to contact you about this course.</p>
      <button type="submit" disabled={status === "sending"} data-cta={"course-enquiry-submit-" + course.slug} className="inline-flex rounded-full bg-brand px-6 py-3 text-sm font-medium text-ink hover:bg-brand-dark hover:text-white disabled:opacity-60">
        {status === "sending" ? "Sending…" : "Send enquiry"}
      </button>
      <p aria-live="polite" className="min-h-5 text-sm text-red-700">{status === "error" ? error : ""}</p>
    </form>
  );
}
