import Link from "next/link";
import { ArrowUpRight, Briefcase } from "@/components/icons/FilledIcons";
import type { WorkItem } from "@/data/work";
import { workPath } from "@/lib/home-content";
import { PortfolioImage } from "@/components/media/PortfolioImage";

export function WorkCards({ items }: { items: WorkItem[] }) {
  return <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((w, i) => {
    const detail = workPath(w.id);
    const href = detail || w.href;
    return <li key={w.id ?? `${w.title}-${i}`} className="flex min-w-0 flex-col rounded-panel bg-card p-6 transition hover:-translate-y-1 motion-reduce:hover:translate-y-0">
      {w.image ? <PortfolioImage src={w.image} alt={w.title} className="mb-4 rounded-card bg-page" imageClassName="block aspect-[4/3] w-full object-contain" /> : <div className="mb-4 grid aspect-[4/3] place-items-center rounded-card bg-page text-brand-dark" aria-hidden="true"><Briefcase size={36} /></div>}
      {w.category && <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-dark">{w.category}</p>}
      {w.client && <p className="text-sm text-muted">{w.client}</p>}
      <h3 className="mt-1 text-lg font-semibold tracking-tight">{w.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{w.summary}</p>
      {href && <div className="mt-auto pt-4"><Link href={href} className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:underline">{detail ? "View Case Study" : "View Project"}<ArrowUpRight size={16} aria-hidden="true" /></Link></div>}
    </li>;
  })}</ul>;
}
