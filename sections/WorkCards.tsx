import Link from "next/link";
import { ArrowUpRight } from "@/components/icons/FilledIcons";
import type { WorkItem } from "@/data/work";
import { workPath } from "@/lib/home-content";
import { PortfolioImage } from "@/components/media/PortfolioImage";
const cleanSummary = (v?: string) => {
  const t = (v ?? "").trim();
  return /^[-\u2013\u2014.]+$/.test(t) ? "" : t;
};
export function WorkCards({items}:{items:WorkItem[]}){
 return <ul className={`site-card-grid grid ${items.length===1?"max-w-3xl":items.length===2?"sm:grid-cols-2 lg:max-w-4xl":"sm:grid-cols-2 lg:grid-cols-3"}`}>{items.map((w,i)=>{
 const detail=workPath(w.id),href=detail||w.href,summary=cleanSummary(w.summary);
 const initials=(w.client||w.title).split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase();
 return <li key={w.id??`${w.title}-${i}`} data-public-card="project" className="relative flex min-w-0 flex-col rounded-panel bg-card">
 {w.image?<PortfolioImage src={w.image} alt={`${w.client||w.title} project`} className="site-card-media mb-4 rounded-card bg-page" imageClassName="block aspect-[4/3] w-full object-contain"/>:<div className="site-card-media mb-4 grid aspect-[4/3] place-items-center rounded-card bg-brand/10" aria-hidden="true"><span className="text-4xl font-bold tracking-tight text-brand-dark">{initials}</span></div>}
 {w.category&&<p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-dark">{w.category}</p>}{w.client&&<p className="text-sm text-muted">{w.client}</p>}
 <h3 className="site-card-heading mt-1 text-lg font-semibold tracking-tight">{href?<Link href={href} className="after:absolute after:inset-0">{w.title}</Link>:w.title}</h3>
 {summary&&<p className="site-card-copy mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{summary}</p>}
 {href&&<div className="mt-auto pt-4"><span className="site-card-link inline-flex items-center gap-2 text-sm font-semibold text-ink">{detail?'View Case Study':'View Project'}<ArrowUpRight size={16} aria-hidden="true"/></span></div>}</li>;
 })}</ul>;
}
