import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkItem } from "@/lib/content";
import { getPage } from "@/lib/pages";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { CtaBand } from "@/components/layout/PageParts";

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
  const sections = [{ title: "Challenge", text: w.challenge }, { title: "Strategy", text: w.strategy }, { title: "Execution", text: w.execution }, { title: "Results", text: w.results }];
  return <>
    <JsonLd data={breadcrumb([["Home", "/"], ["Selected Work", "/work-with-me"], [w.title, `/work-with-me/${id}`]])} />
    <article className="mx-auto max-w-4xl px-5 pb-12 pt-32 md:px-8 md:pt-40">
      <Link href="/work-with-me#work" className="text-sm text-muted hover:underline">← All projects</Link>
      <header className="mt-6">
        <p className="text-sm font-medium text-brand-dark">{[w.category, w.client].filter(Boolean).join(" · ")}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">{w.title}</h1>
        <p className="mt-4 whitespace-pre-line text-lg text-muted">{w.summary}</p>
      </header>
      {w.image && <img src={w.image} alt={w.title} className="mt-8 max-h-[600px] w-full rounded-panel bg-card object-contain" />}
      {sections.filter(s => s.text?.trim()).map(s => <section key={s.title} className="mt-8"><h2 className="text-2xl font-semibold tracking-tight">{s.title}</h2><p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{s.text}</p></section>)}
      {w.href && <a href={w.href} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-medium">Visit Project ↗</a>}
    </article>
    <CtaBand title="Have a project in mind?" text="Send a short brief and I'll get back to you." cta={{ label: "Start a project", href: "/contact?topic=start-a-project", id: "case-study-cta" }} />
  </>;
}
