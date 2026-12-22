"use client";

import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { useRef, useState } from "react";
import { SmartIcon } from "@/components/icons/SmartIcon";
import type { SmartIconFields } from "@/lib/smart-icons";
import { X } from "@/components/icons/FilledIcons";
import type { Course } from "@/data/courses";
import { CourseEnquiryForm } from "./CourseEnquiryForm";

export type CourseCardData = SmartIconFields & Pick<Course, "slug" | "title" | "summary" | "duration" | "image" | "admissionOpen" | "feePkr" | "discountedFeePkr" | "nextBatch" | "batchDays" | "batchTimings" | "mode" | "seatsTotal" | "seatsFilled">;

export function CourseCard({ course }: { course: CourseCardData }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [failedImage, setFailedImage] = useState<string | undefined>();
  const cover = course.image && course.image !== failedImage ? course.image : undefined;
  const detailHref = "/training/" + encodeURIComponent(course.slug);

  function openEnquiry() {
    setFormVisible(true);
    dialog.current?.showModal();
  }

  return (
    <article data-public-card="course" className="group flex h-full min-w-0 flex-col rounded-panel bg-card">
      <div className="relative">
        <Link href={detailHref} aria-label={"View " + course.title + " course details"} className="block">
          <div className="site-card-media mb-4 aspect-[4/3] w-full overflow-hidden rounded-card bg-page">
            {cover ? <img src={cover} alt={`${course.title} course cover`} loading="lazy" decoding="async" onError={() => setFailedImage(cover)} className="h-full w-full object-cover" /> : <div aria-hidden="true" data-icon-badge="true" className="grid h-full place-items-center bg-brand/10 text-brand"><SmartIcon title={course.title} secondary={course.summary} context="course" fields={course} size={52}/></div>}
          </div>
        </Link>
        <span className="mb-2 flex min-h-[22px] items-center">
        {course.admissionOpen && (
          <span className="inline-flex overflow-hidden rounded-full text-[10px] font-bold uppercase tracking-wide">
            <span className="bg-[#1a1d21] px-2.5 py-1 text-white"><SiteText name="copy_training_course_card_admission" /></span>
            <span className="bg-brand px-2.5 py-1 text-[#1a1d21]"><SiteText name="copy_training_course_card_open" /></span>
          </span>
        )}
        </span>
        <Link href={detailHref} className="block">
          <h3 className="site-card-heading flex min-h-[3.25rem] items-start gap-2 text-lg font-semibold leading-snug tracking-tight"><SmartIcon title={course.title} secondary={course.summary} context="course" fields={course} size={21} className="mt-0.5 shrink-0 text-brand-dark"/><span className="min-w-0">{course.title}</span></h3>
        </Link>
      </div>
      <p className="site-card-copy mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-relaxed text-muted">{course.summary}</p>
      <div className="mt-auto pt-4 text-sm text-muted">
        {course.duration && <p className="text-xs font-medium uppercase tracking-wide"><SiteText name="copy_training_course_card_duration" />{" "}{course.duration}</p>}
        <p className="mt-1 font-semibold text-ink">{course.discountedFeePkr ? <>Rs {course.discountedFeePkr.toLocaleString()} <span className="font-normal text-muted line-through">Rs {course.feePkr?.toLocaleString()}</span></> : course.feePkr ? <>Rs {course.feePkr.toLocaleString()}</> : "Fee: ask on enquiry"}</p>
        {(course.nextBatch || course.mode) && <p className="mt-1 text-xs">{course.nextBatch ? <>Next batch: {course.nextBatch}{course.batchDays ? ` · ${course.batchDays}` : ""}{course.batchTimings ? ` · ${course.batchTimings}` : ""}</> : null}{course.mode ? <>{course.nextBatch ? " · " : ""}{course.mode}</> : null}</p>}
        {course.seatsTotal ? <p className="mt-1 text-xs">{Math.max(0, course.seatsTotal - (course.seatsFilled ?? 0))} of {course.seatsTotal} seats left</p> : null}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href={detailHref} data-cta={"course-details-" + course.slug} className="inline-flex min-h-11 items-center justify-center rounded-full border border-ink/15 bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-brand/30"><SiteText name="copy_training_course_card_view_details" /></Link>
        <button type="button" onClick={openEnquiry} data-cta={"course-enquire-" + course.slug} className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-4 py-2.5 text-sm font-medium text-ink hover:bg-brand-dark hover:text-white"><SiteText name="copy_training_course_card_enquire_now" /></button>
      </div>
      <dialog ref={dialog} onClose={() => setFormVisible(false)} aria-label={"Enquire about " + course.title} className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-[460px] overflow-y-auto rounded-panel bg-card p-6 text-ink shadow-xl backdrop:bg-black/60">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div><h3 className="text-xl font-semibold"><SiteText name="copy_training_course_card_course_enquiry" /></h3><p className="mt-1 text-sm text-muted"><SiteText name="copy_training_course_card_share_your_details_and_we_will_get_back_to_you" /></p></div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close enquiry form" className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white"><X size={20} /></button>
        </div>
        {formVisible && <CourseEnquiryForm course={{slug:course.slug,title:course.title}} batch={course.nextBatch} />}
      </dialog>
    </article>
  );
}
