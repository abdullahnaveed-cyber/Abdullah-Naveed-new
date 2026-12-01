"use client";
import { useState } from "react";
import { Quote, UserRound, ArrowUpRight } from "lucide-react";

export type Testimonial = { id: string; quote: string; name: string; role?: string; kind: "client" | "student"; order?: number; image?: string; videoUrl?: string };
const tabs = [{ key: "client", label: "For Businesses" }, { key: "student", label: "For Students" }] as const;
export default function Testimonials({ items }: { items: Testimonial[] }) {
  const available = tabs.filter(t => items.some(i => i.kind === t.key));
  const [selected, setSelected] = useState<"client" | "student">("client");
  const active = available.some(t => t.key === selected) ? selected : available[0]?.key;
  if (!active) return null;
  const current = items.filter(i => i.kind === active).sort((a,b) => (a.order ?? 0) - (b.order ?? 0));
  return <section id="testimonials" aria-labelledby="testimonials-heading" className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
    <h2 id="testimonials-heading" className="text-2xl font-semibold tracking-tight md:text-3xl">What People Say About Me</h2>
    {available.length > 1 && <div role="group" aria-label="Testimonial audience" className="mt-5 inline-flex flex-wrap rounded-full bg-card p-1">
      {available.map(t => <button key={t.key} type="button" aria-pressed={active === t.key} onMouseEnter={() => setSelected(t.key)} onFocus={() => setSelected(t.key)} onClick={() => setSelected(t.key)} className={`rounded-full px-4 py-2 text-sm font-medium transition ${active === t.key ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>{t.label}</button>)}
    </div>}
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{current.map(t => <li key={t.id} className="flex min-w-0 flex-col rounded-panel bg-card p-5 sm:p-6">
      <Quote size={28} className="text-brand-dark" aria-hidden="true" />
      <blockquote className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed text-ink">“{t.quote}”</blockquote>
      <div className="mt-auto flex items-center gap-3 pt-6">
        {t.image ? <img src={t.image} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-full object-cover" /> : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand/15 text-brand-dark"><UserRound size={20} aria-hidden="true" /></span>}
        <div className="min-w-0"><p className="break-words text-sm font-semibold">{t.name}</p>{t.role && <p className="break-words text-xs text-muted">{t.role}</p>}</div>
      </div>
      {t.videoUrl && <a href={t.videoUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-medium hover:underline">Watch Testimonial <ArrowUpRight size={15} aria-hidden="true" /></a>}
    </li>)}</ul>
  </section>;
}
