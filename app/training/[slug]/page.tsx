import { SiteText } from "@/components/edit/SiteText";
import { SmartIcon } from "@/components/icons/SmartIcon";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { CourseEnquiryForm } from "@/components/training/CourseEnquiryForm";
import { getCourse } from "@/lib/content";
import { breadcrumb, coursesLd } from "@/lib/jsonld";
import { getPage } from "@/lib/pages";
import { buildMetadata } from "@/lib/seo";
import { decodeRich } from "@/lib/rich-content";
import { RichBody } from "@/components/content/RichBody";
export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const [course, training] = await Promise.all([getCourse((await params).slug), getPage("training")]);
  if (!course || training?.visible === false) return {};
  return buildMetadata({ title: course.title, description: course.summary, seo: course, path: "/training/" + course.slug });
}
export default async function CoursePage({ params }: Props) {
  const [course, training] = await Promise.all([getCourse((await params).slug), getPage("training")]);
  if (!course || training?.visible === false) notFound();
  const path = "/training/" + course.slug;
  const rich=decodeRich(course.richBody);
  return (
    <>
      <JsonLd data={coursesLd([course])} />
      <JsonLd data={breadcrumb([["Home", "/"], ["Training", "/training"], [course.title, path]])} />
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-32 md:px-8 md:pt-40">
        <Link href="/training" className="text-sm font-medium text-muted underline underline-offset-4 hover:text-ink"><SiteText name="copy_training_detail_template_all_courses" /></Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-14">
          <article className="min-w-0">
            <p className="text-sm font-medium uppercase tracking-wide text-muted"><SmartIcon title={course.title} context="course" secondary={course.summary} fields={course} size={20} className="mr-2 align-middle text-brand"/><SiteText name="copy_training_detail_template_training_courses" /></p>
            <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">{course.title}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{course.summary}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              {course.duration && <span className="rounded-full bg-card px-4 py-2"><strong><SiteText name="copy_training_detail_template_duration" /></strong> {course.duration}</span>}
              {course.delivery && <span className="rounded-full bg-card px-4 py-2"><strong><SiteText name="copy_training_detail_template_format" /></strong> {course.delivery}</span>}
              <span className="rounded-full bg-card px-4 py-2"><strong>Fee</strong> {course.discountedFeePkr ? `Rs ${course.discountedFeePkr.toLocaleString()} (was Rs ${course.feePkr?.toLocaleString()})` : course.feePkr ? `Rs ${course.feePkr.toLocaleString()}` : "Ask on enquiry"}</span>
              {course.nextBatch && <span className="rounded-full bg-card px-4 py-2"><strong>Next batch</strong> {course.nextBatch}{course.batchDays ? ` · ${course.batchDays}` : ""}{course.batchTimings ? ` · ${course.batchTimings}` : ""}</span>}
              {course.mode && <span className="rounded-full bg-card px-4 py-2"><strong>Mode</strong> {course.mode}</span>}
              {course.seatsTotal ? <span className="rounded-full bg-card px-4 py-2"><strong>Seats</strong> {Math.max(0, course.seatsTotal - (course.seatsFilled ?? 0))} of {course.seatsTotal} left</span> : null}
            </div>
            {course.image && <img decoding="async" loading="lazy" src={course.image} alt={`${course.title} course cover`} className="mt-8 max-h-[440px] w-full rounded-panel bg-page object-contain" />}
            {rich!==null?<div className="mt-10"><RichBody blocks={rich}/></div>:<>
            {course.overview && <section className="mt-10"><h2 className="text-2xl font-semibold"><SiteText name="copy_training_detail_template_about_this_course" /></h2><p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{course.overview}</p></section>}
            {course.audience && <section className="mt-10"><h2 className="text-2xl font-semibold"><SiteText name="copy_training_detail_template_who_this_course_is_for" /></h2><p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{course.audience}</p></section>}
            {!!course.outcomes?.length && <section className="mt-10"><h2 className="text-2xl font-semibold"><SiteText name="copy_training_detail_template_what_you_can_learn" /></h2><ul className="mt-3 list-disc space-y-2 pl-5 text-muted">{course.outcomes.map((item, index) => <li key={index}>{item}</li>)}</ul></section>}
            </>}
          </article>
          <aside id="enquire" aria-labelledby="enquire-heading" className="h-fit scroll-mt-28 rounded-panel bg-card p-6 lg:sticky lg:top-28">
            <h2 id="enquire-heading" className="text-xl font-semibold"><SiteText name="copy_training_detail_template_enquire_about_this_course" /></h2>
            <p className="mb-5 mt-2 text-sm text-muted"><SiteText name="copy_training_detail_template_share_your_details_and_we_will_get_back_to_you" /></p>
            {(course.syllabusText || course.syllabusUrl) && <div className="mb-5 rounded-panel bg-card p-5"><h2 className="mb-2 text-lg font-semibold">Syllabus</h2>{course.syllabusText && <p className="whitespace-pre-line text-sm text-muted">{course.syllabusText}</p>}{course.syllabusUrl && <a href={course.syllabusUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 items-center rounded-full border border-ink/15 bg-white px-4 py-2.5 text-sm font-medium">Download syllabus PDF</a>}</div>}
            {course.admissionOpen === true && <Link href={`/apply?course=${encodeURIComponent(course.slug)}`} className="mb-5 inline-flex w-full justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-ink hover:bg-brand-dark hover:text-white">Enroll now</Link>}
            <CourseEnquiryForm course={{ slug: course.slug, title: course.title }} />
          </aside>
        </div>
      </div>
    </>
  );
}
