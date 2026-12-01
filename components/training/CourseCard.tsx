"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { X } from "lucide-react";
import type { Course } from "@/data/courses";
import { CourseEnquiryForm } from "./CourseEnquiryForm";

export function CourseCard({ course }: { course: Course }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [formVisible, setFormVisible] = useState(false);
  const detailHref = "/training/" + encodeURIComponent(course.slug);

  function openEnquiry() {
    setFormVisible(true);
    dialog.current?.showModal();
  }

  return (
    <article className="flex h-full flex-col rounded-panel bg-card p-6 transition duration-300 hover:-translate-y-1 hover:bg-brand/25 motion-reduce:hover:translate-y-0">
      <div className="relative">
        <Link href={detailHref} aria-label={"View " + course.title + " course details"} className="block">
          {course.image && (
            <div className="mb-4 aspect-[4/3] w-full overflow-hidden rounded-card">
              <img src={course.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
            </div>
          )}
          <h3 className="text-lg font-semibold leading-snug tracking-tight">{course.title}</h3>
        </Link>
        {course.admissionOpen && (
          <span className="absolute right-2 top-2 flex overflow-hidden rounded-full text-[10px] font-bold uppercase tracking-wide">
            <span className="bg-[#1a1d21] px-2.5 py-1 text-white">Admission</span>
            <span className="bg-brand px-2.5 py-1 text-[#1a1d21]">Open</span>
          </span>
        )}
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-muted">{course.summary}</p>
      {course.duration && <p className="mt-auto pt-4 text-xs font-medium uppercase tracking-wide text-muted">Duration: {course.duration}</p>}
      <div className={course.duration ? "mt-4 flex flex-wrap gap-2" : "mt-auto flex flex-wrap gap-2 pt-4"}>
        <Link href={detailHref} data-cta={"course-details-" + course.slug} className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-brand/30">View Details</Link>
        <button type="button" onClick={openEnquiry} data-cta={"course-enquire-" + course.slug} className="inline-flex items-center justify-center rounded-full bg-brand px-4 py-2.5 text-sm font-medium text-ink hover:bg-brand-dark hover:text-white">Enquire Now</button>
      </div>
      <dialog ref={dialog} onClose={() => setFormVisible(false)} aria-label={"Enquire about " + course.title} className="m-auto w-[min(460px,calc(100%-2rem))] rounded-panel bg-card p-6 text-ink shadow-xl backdrop:bg-black/60">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div><h2 className="text-xl font-semibold">Course enquiry</h2><p className="mt-1 text-sm text-muted">Share your details and we will get back to you.</p></div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close enquiry form" className="rounded-full p-2 hover:bg-white"><X size={20} /></button>
        </div>
        {formVisible && <CourseEnquiryForm course={course} />}
      </dialog>
    </article>
  );
}
