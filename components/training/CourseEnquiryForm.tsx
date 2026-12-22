"use client";

import { SiteText } from "@/components/edit/SiteText";
import { useId, useState, type FormEvent } from "react";
import { Honeypot } from "@/components/forms/Honeypot";
import { send, type Status } from "@/components/forms/send";

type Props = { course: { slug: string; title: string }; batch?: string };
const field = "w-full rounded-card border border-line bg-white px-4 py-3 text-sm";

export function CourseEnquiryForm({ course, batch }: Props) {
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
        topic: batch ? `${course.title} — batch ${batch}` : course.title,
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
        <p className="font-semibold"><SiteText name="copy_training_course_enquiry_form_thank_you_your_enquiry_has_been_received" /></p>
        <p className="text-muted"><SiteText name="copy_training_course_enquiry_form_we_will_contact_you_about" />{" "}{course.title}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative space-y-4">
      <Honeypot />
      <div>
        <label htmlFor={id + "-course"} className="mb-1 block text-sm font-medium"><SiteText name="copy_training_course_enquiry_form_selected_course" /></label>
        <input id={id + "-course"} value={course.title} readOnly className={field + " bg-page text-muted"} />
      </div>
      <div>
        <label htmlFor={id + "-name"} className="mb-1 block text-sm font-medium"><SiteText name="copy_training_course_enquiry_form_your_name" /> <span aria-hidden="true" className="text-brand-dark">*</span></label>
        <input id={id + "-name"} name="name" required placeholder="Your full name" minLength={2} maxLength={80} autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor={id + "-phone"} className="mb-1 block text-sm font-medium"><SiteText name="copy_training_course_enquiry_form_whats_app_number" /> <span aria-hidden="true" className="text-brand-dark">*</span></label>
        <input id={id + "-phone"} name="phone" type="tel" required maxLength={32} autoComplete="tel" placeholder="03XX XXXXXXX" className={field} />
      </div>
      <p className="text-xs leading-relaxed text-muted"><SiteText name="copy_training_course_enquiry_form_we_will_use_these_details_to_contact_you_about_this_co" /></p>
      <button type="submit" disabled={status === "sending"} data-cta={"course-enquiry-submit-" + course.slug} className="inline-flex rounded-full bg-brand px-6 py-3 text-sm font-medium text-ink hover:bg-brand-dark hover:text-white disabled:opacity-60">
        {status === "sending" ? "Sending…" : <SiteText name="copy_training_course_enquiry_form_send_enquiry" />}
      </button>
      <p aria-live="polite" className="min-h-5 text-sm text-red-700">{status === "error" ? error : ""}</p>
    </form>
  );
}
