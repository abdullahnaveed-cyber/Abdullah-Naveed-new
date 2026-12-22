import Link from "next/link";
import { listResources } from "@/lib/resources";
import { getSettings } from "@/lib/settings";
import { ResourceGate } from "@/components/resources/ResourceGate";
import { notFound } from "next/navigation";
import { isPageOff } from "@/lib/page-visibility";
export const dynamic = "force-dynamic";
export const metadata = { title: "Free Resources | Abdullah Naveed", description: "Free guides, templates and checklists on AI marketing, branding, e-commerce and design by Abdullah Naveed." };
export default async function ResourcesPage() {
  if (await isPageOff("resources")) notFound();
  const [resources, cfg] = await Promise.all([listResources(true), getSettings()]);
  return <section className="mx-auto max-w-7xl px-5 pb-20 pt-32 md:px-8 md:pt-36">
    <nav aria-label="Breadcrumb" className="mb-6 flex gap-2 text-sm text-muted"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Resources</span></nav>
    <p className="text-xs font-bold uppercase tracking-[.14em] text-brand-dark">{cfg.resourcesEyebrow}</p>
    <h1 className="mt-3 max-w-3xl text-[clamp(2.35rem,5.2vw,4.35rem)] font-semibold leading-[1.06] tracking-[-.052em]">{cfg.resourcesTitle}</h1>
    <p className="mt-4 max-w-2xl leading-relaxed text-muted">{cfg.resourcesIntro}</p>
    {resources.length === 0 ? <div className="mt-10 rounded-panel bg-card p-8"><h2 className="text-xl font-semibold">{cfg.resourcesEmptyTitle}</h2><p className="mt-2 text-sm text-muted">{cfg.resourcesEmptyText} Explore the <a className="underline" href="/training">courses</a> or <a className="underline" href="/books">books</a>.</p></div>
    : <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{resources.map(r => <article key={r.id} className="flex flex-col rounded-panel bg-card p-6">
        {r.coverUrl && <img decoding="async" src={r.coverUrl} alt={`${r.title} cover`} className="mb-4 aspect-[4/3] w-full rounded-card object-cover" loading="lazy" />}
        {r.category && <p className="text-xs font-bold uppercase tracking-wide text-brand-dark">{r.category}</p>}
        <h2 className="mt-1 text-xl font-semibold">{r.title || "(Untitled resource)"}</h2>
        <p className="mt-2 flex-1 text-sm text-muted">{r.description}</p>
        <div className="mt-5">{(r.filePath || r.externalUrl) ? <ResourceGate id={r.id} title={r.title} gated={r.gated} /> : <p className="text-sm text-muted">Download coming soon.</p>}</div>
      </article>)}</div>}
  </section>;
}
