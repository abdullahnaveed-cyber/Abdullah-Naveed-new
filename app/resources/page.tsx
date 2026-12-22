import { listResources } from "@/lib/resources";
import { ResourceGate } from "@/components/resources/ResourceGate";
export const dynamic = "force-dynamic";
export const metadata = { title: "Free Resources | Abdullah Naveed", description: "Free guides, templates and checklists on AI marketing, branding, e-commerce and design by Abdullah Naveed." };
export default async function ResourcesPage() {
  const resources = await listResources(true);
  return <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
    <p className="text-sm font-bold uppercase tracking-wide text-brand-dark">Free resources</p>
    <h1 className="mt-2 text-4xl font-semibold tracking-tight">Guides &amp; templates, free</h1>
    <p className="mt-3 max-w-2xl text-muted">Practical downloads from my consulting and training work. Some open instantly, some ask for your email so I can send updates — no spam, unsubscribe any time.</p>
    {resources.length === 0 ? <div className="mt-10 rounded-panel bg-card p-8"><h2 className="text-xl font-semibold">Free resources coming soon</h2><p className="mt-2 text-sm text-muted">The first guides are being prepared. Meanwhile, explore the <a className="underline" href="/training">courses</a> or <a className="underline" href="/books">books</a>.</p></div>
    : <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{resources.map(r => <article key={r.id} className="flex flex-col rounded-panel bg-card p-6">
        {r.coverUrl && <img decoding="async" src={r.coverUrl} alt={`${r.title} cover`} className="mb-4 aspect-[4/3] w-full rounded-card object-cover" loading="lazy" />}
        {r.category && <p className="text-xs font-bold uppercase tracking-wide text-brand-dark">{r.category}</p>}
        <h2 className="mt-1 text-xl font-semibold">{r.title || "(Untitled resource)"}</h2>
        <p className="mt-2 flex-1 text-sm text-muted">{r.description}</p>
        <div className="mt-5">{(r.filePath || r.externalUrl) ? <ResourceGate id={r.id} title={r.title} gated={r.gated} /> : <p className="text-sm text-muted">Download coming soon.</p>}</div>
      </article>)}</div>}
  </section>;
}
