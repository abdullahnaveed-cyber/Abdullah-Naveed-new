import type { Metadata } from "next";
import Link from "next/link";
import { getCourses } from "@/lib/content";
import { ApplyForm } from "@/components/training/ApplyForm";
export const metadata: Metadata = { title: "Apply for a course", description: "Apply for a practical digital skills course with Abdullah Naveed — graphic design, digital marketing, e-commerce, AI and video." };
export const revalidate = 60;
export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ course?: string | string[] }> }) {
  const requested = (await searchParams)?.course;
  const courses = (await getCourses()).filter(c => c.title.trim() && c.slug.trim() && c.admissionOpen === true)
    .map(({ slug, title, nextBatch, mode }) => ({ slug, title, nextBatch, mode }));
  return <div className="mx-auto max-w-7xl px-5 pb-20 pt-32 md:px-8 md:pt-36">
    <nav aria-label="Breadcrumb" className="mb-6 flex gap-2 text-sm text-muted"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true">/</span><Link href="/training" className="hover:underline">Training</Link><span aria-hidden="true">/</span><span aria-current="page">Apply</span></nav>
    <div className="grid min-w-0 items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.14em] text-brand-dark">Admissions</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">Apply for a course</h1>
        <p className="mt-4 max-w-xl leading-relaxed text-muted">Choose your course and share your details. Your application goes straight to Abdullah Naveed — you will be contacted with admission details, timings and next steps.</p>
        <ol className="mt-8 grid gap-3">
          {["Submit the application form", "Get a reply on WhatsApp/email with batch details", "Confirm your seat and start learning"].map((s, i) =>
            <li key={s} className="flex items-center gap-3 rounded-card bg-card p-4"><span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-brand font-bold text-[#171717]">{i + 1}</span><span className="font-medium">{s}</span></li>)}
        </ol>
        <p className="mt-6 text-sm text-muted">Not sure which course fits? <Link href="/training" className="font-semibold text-brand-dark underline underline-offset-4">Use the 30-second course finder</Link></p>
      </div>
      <div className="min-w-0 rounded-panel bg-card p-5 shadow-sm sm:p-8">
        <ApplyForm courses={courses} initialCourse={typeof requested === "string" ? requested : ""} />
      </div>
    </div>
  </div>;
}
