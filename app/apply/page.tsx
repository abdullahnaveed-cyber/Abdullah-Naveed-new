import type { Metadata } from "next";
import Link from "next/link";
import { getCourses } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { ChevronDown, ArrowUpRight } from "@/components/icons/FilledIcons";
import { ApplyForm } from "@/components/training/ApplyForm";
import { notFound } from "next/navigation";
import { isPageOff } from "@/lib/page-visibility";
export const metadata: Metadata = { title: "Apply for a course — Admission form", description: "Apply for a practical digital skills course with Abdullah Naveed — graphic design, digital marketing, e-commerce, AI and video." };
export const revalidate = 60;
export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ course?: string | string[] }> }) {
  if (await isPageOff("apply")) notFound();
  const requested = (await searchParams)?.course;
  const [allCourses, cfg] = await Promise.all([getCourses(), getSettings()]);
  const courses = allCourses.filter(c => c.title.trim() && c.slug.trim() && c.admissionOpen === true)
    .map(c => ({ slug: c.slug, title: c.title, nextBatch: c.nextBatch, mode: c.mode,
      feeLabel: c.discountedFeePkr ? `Rs ${c.discountedFeePkr.toLocaleString("en-PK")}` : c.feePkr ? `Rs ${c.feePkr.toLocaleString("en-PK")}` : "" }));
  const steps = cfg.applySteps.split("\n").map(s => s.trim()).filter(Boolean);
  const faqs = [1, 2, 3].map(i => ({
    q: cfg[`applyFaq${i}Q` as keyof typeof cfg], a: cfg[`applyFaq${i}A` as keyof typeof cfg],
  })).filter(f => f.q.trim() && f.a.trim());
  return <div className="mx-auto max-w-7xl px-5 pb-20 pt-32 md:px-8 md:pt-36">
    <nav aria-label="Breadcrumb" className="mb-6 flex gap-2 text-sm text-muted"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true">/</span><Link href="/training" className="hover:underline">Training</Link><span aria-hidden="true">/</span><span aria-current="page">Apply</span></nav>
    <div className="grid min-w-0 items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.14em] text-brand-dark">{cfg.applyEyebrow}</p>
        <h1 className="mt-3 text-[clamp(2.35rem,5.2vw,4.35rem)] font-semibold leading-[1.06] tracking-[-.052em]">{cfg.applyTitle}</h1>
        <p className="mt-4 max-w-xl leading-relaxed text-muted">{cfg.applyIntro}</p>
        {steps.length > 0 && <ol className="mt-8 grid gap-3">
          {steps.map((s, i) =>
            <li key={s} className="flex items-center gap-3 rounded-card bg-card p-4"><span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-brand font-bold text-[#171717]">{i + 1}</span><span className="font-medium">{s}</span></li>)}
        </ol>}
        {cfg.applyHelpText && <p className="mt-6 text-sm text-muted">{cfg.applyHelpText} <Link href="/training" className="font-semibold text-brand-dark underline underline-offset-4">Open Training page</Link></p>}
        <p className="mt-4 text-sm text-muted">Need help with the form? <a href="https://wa.me/923455322869" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-dark underline underline-offset-4">WhatsApp Abdullah Naveed</a></p>
      </div>
      <div className="min-w-0 rounded-panel bg-card p-5 shadow-sm sm:p-8">
        <h2 className="mb-5 text-xl font-bold">Admission form</h2>
        <ApplyForm courses={courses} initialCourse={typeof requested === "string" ? requested : ""} />
      </div>
    </div>
    {faqs.length > 0 && <section className="mt-16 grid gap-8 lg:grid-cols-[minmax(0,.75fr)_minmax(0,1.25fr)] lg:gap-12" aria-labelledby="apply-faq">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.14em] text-brand-dark">{cfg.applyFaqEyebrow}</p>
        <h2 id="apply-faq" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{cfg.applyFaqHeading}</h2>
        {cfg.applyFaqIntro && <p className="mb-5 mt-3 leading-relaxed text-muted">{cfg.applyFaqIntro}</p>}
        <Link href="/contact?topic=training#message" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-[#171717] hover:bg-brand-dark hover:text-white">Ask me directly <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className="grid content-start gap-2.5">
        {faqs.map((f, i) => <details key={f.q} open={i === 0} className="group rounded-2xl border border-line bg-card px-4 py-1 open:border-brand">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-[.95rem] font-semibold [&::-webkit-details-marker]:hidden">{f.q}<ChevronDown size={18} aria-hidden="true" className="flex-none text-brand-dark transition-transform group-open:rotate-180" /></summary>
          <p className="pb-4 text-sm leading-relaxed text-muted">{f.a}</p>
        </details>)}
      </div>
    </section>}
  </div>;
}
