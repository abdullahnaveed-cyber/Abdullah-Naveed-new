import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getWorkItem } from "@/lib/content";
import { getPage } from "@/lib/pages";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { CtaBand } from "@/components/layout/PageParts";
import { Button } from "@/components/ui/button";

export const revalidate = 60;
type Params = { params: Promise<{ id: string }> };
async function load(id: string) {
  const [page, item] = await Promise.all([getPage("work-with-me"), getWorkItem(id)]);
  if (page?.visible === false || !item) notFound();
  return item;
}
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const w = await load(id);
  return buildMetadata({ title: w.title, description: w.summary, path: `/work-with-me/${id}` });
}
export default async function CaseStudyPage({ params }: Params) {
  const { id } = await params;
  const w = await load(id);
  const sections = [{ title: "Challenge", text: w.challenge }, { title: "Strategy", text: w.strategy }, { title: "Execution", text: w.execution }, { title: "Results", text: w.results }].filter(s => s.text?.trim());
  const facts = [{ label: "Client", value: w.client }, { label: "Category", value: w.category }].filter(f => f.value?.trim());
  return <>
    <JsonLd data={breadcrumb([["Home", "/"], ["Selected Work", "/work-with-me"], [w.title, `/work-with-me/${id}`]])} />
    <article className="mx-auto max-w-7xl px-5 pb-6 pt-28 md:px-8 md:pt-36">
      <Link href="/work-with-me#work" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink"><ArrowLeft size={16} aria-hidden="true" /> All projects</Link>
      <header className={`mt-5 grid items-center gap-6 rounded-panel bg-card p-5 sm:p-8 lg:p-10 ${w.image ? "lg:grid-cols-2" : ""}`}>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-dark">Case study{w.category ? ` · ${w.category}` : ""}</p>
          <h1 className="mt-3 break-words text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{w.title}</h1>
          {w.summary?.trim() && <p className="mt-4 whitespace-pre-line break-words text-base leading-relaxed text-muted sm:text-lg">{w.summary}</p>}
          {facts.length > 0 && <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-5">{facts.map(f => <div key={f.label} className="min-w-0 max-w-full"><dt className="text-xs font-medium uppercase tracking-wide text-muted">{f.label}</dt><dd className="mt-1 break-words text-sm font-semibold">{f.value}</dd></div>)}</dl>}
          {w.href && <a href={w.href} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-ink hover:bg-brand-dark hover:text-white">Visit Project <ArrowUpRight size={16} aria-hidden="true" /></a>}
        </div>
        {w.image && <figure className="flex min-w-0 items-center justify-center overflow-hidden rounded-card bg-page p-3 sm:p-5"><img src={w.image} alt={w.title} className="max-h-[380px] w-full object-contain" /></figure>}
      </header>
      {sections.length > 0 && <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-8">
        <aside className="min-w-0">
          <nav aria-label="Case study sections" className="rounded-card bg-card p-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold tracking-tight">In this case study</h2>
            <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col">{sections.map(s => <li key={s.title}><a href={`#${s.title.toLowerCase()}`} className="block rounded-xl bg-page px-3 py-2 text-sm font-medium hover:text-brand-dark">{s.title}</a></li>)}</ul>
          </nav>
        </aside>
        <div className="min-w-0 space-y-4">{sections.map(s => <section key={s.title} id={s.title.toLowerCase()} className="scroll-mt-28 rounded-card bg-card p-5 sm:p-8"><h2 className="text-xl font-semibold tracking-tight md:text-2xl">{s.title}</h2><p className="mt-3 whitespace-pre-line break-words text-base leading-relaxed text-muted">{s.text}</p></section>)}</div>
      </div>}
      <div className="mt-8"><Button href="/work-with-me#work" variant="ghost"><ArrowLeft size={16} aria-hidden="true" /> View All Projects</Button></div>
    </article>
    <CtaBand title="Have a project in mind?" text="Send a short brief and I'll get back to you." cta={{ label: "Start a project", href: "/contact?topic=start-a-project", id: "case-study-cta" }} />
  </>;
}
