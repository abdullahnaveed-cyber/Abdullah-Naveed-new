"use client";
import { useSiteCopy, SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import TestimonialVideo from "./TestimonialVideo";
import { testimonialVideo } from "@/lib/testimonial-video";
import { ChevronLeft, ChevronRight, Star, UserRound } from "@/components/icons/FilledIcons";

export type Testimonial = { id: string; quote: string; name: string; role?: string; kind: "client" | "student"; order?: number; image?: string; videoUrl?: string; videoLayout?: string; videoShape?: string; videoPoster?: string; rating?: number };
const tabs = [{ key: "client", label: "For Businesses" }, { key: "student", label: "For Students" }] as const;

function TestimonialCard({ item }: { item: Testimonial }) {
  const rating = item.rating;
  const hasRating = typeof rating === "number" && Number.isInteger(rating) && rating >= 1 && rating <= 5;
  return <li className="flex min-w-0 snap-start flex-col rounded-card border border-ink/5 bg-card p-5 shadow-sm sm:p-6">
    <div className="flex items-center gap-3">
      {item.image ? <img src={item.image} alt="" loading="lazy" decoding="async" className="h-12 w-12 shrink-0 rounded-full object-cover" /> : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand/15 text-brand-dark"><UserRound size={22} aria-hidden="true" /></span>}
      <div className="min-w-0">
        <p className="break-words text-base font-semibold leading-snug text-ink">{item.name}</p>
        {item.role && <p className="mt-0.5 break-words text-sm leading-snug text-muted">{item.role}</p>}
      </div>
    </div>
    {item.quote && <blockquote className="mt-5 whitespace-pre-line break-words text-sm leading-relaxed text-ink">“{item.quote}”</blockquote>}
    <TestimonialVideo {...item}><SiteText name="copy_home_testimonials_watch_testimonial" /></TestimonialVideo>
    {hasRating && <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
      {hasRating && <span role="img" aria-label={`${rating} out of 5 stars`} className="flex items-center gap-1 text-brand-dark">
        {[1,2,3,4,5].map(n => <Star key={n} size={16} fill={n <= rating! ? "currentColor" : "none"} className={n <= rating! ? "text-brand" : "opacity-40"} aria-hidden="true" />)}
      </span>}
    </div>}
  </li>;
}

function TestimonialCarousel({ items }: { items: Testimonial[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [pages, setPages] = useState<number[]>([0]);
  const [page, setPage] = useState(0);
  const twoRows = items.length >= 4 && !items.some(item => { const source = testimonialVideo(item.videoUrl); return source && source.kind !== "link"; });
  const columns = items.length <= 2 || items.length === 4 ? 2 : 3;
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let stops = [0];
    const sync = () => {
      const x = el.scrollLeft;
      setPage(stops.reduce((best, offset, i) => Math.abs(offset - x) < Math.abs(stops[best] - x) ? i : best, 0));
    };
    const measure = () => {
      const max = Math.max(0, el.scrollWidth - el.clientWidth);
      // Measure physical positions in the scrolling element, independent of the page's margins.
      const origin = el.getBoundingClientRect().left;
      const offsets = Array.from(new Set(Array.from(el.children, child => Math.round(child.getBoundingClientRect().left - origin + el.scrollLeft)))).sort((a,b) => a-b);
      const visible = Math.max(1, offsets.filter(x => x < el.clientWidth - 1).length);
      stops = [0];
      for (let i = visible; i < offsets.length; i += visible) {
        const x = Math.min(max, Math.max(0, offsets[i]));
        if (x - stops[stops.length - 1] > 2) stops.push(x);
      }
      if (max - stops[stops.length - 1] > 2) stops.push(max);
      setPages(stops);
      sync();
    };
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : undefined;
    observer?.observe(el);
    window.addEventListener("resize", measure);
    el.addEventListener("scroll", sync, { passive: true });
    measure();
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); el.removeEventListener("scroll", sync); };
  }, [items.length, twoRows]);

  const goTo = (index: number) => {
    const el = track.current;
    if (!el || index < 0 || index >= pages.length) return;
    el.scrollTo({ left: pages[index], behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return <>
    <ul ref={track} tabIndex={0} aria-label="Testimonials — scroll horizontally to see more" className={`relative mt-8 grid grid-flow-col auto-cols-[100%] grid-rows-1 gap-4 overflow-x-auto overscroll-x-contain snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:auto-cols-[calc((100%_-_1rem)/2)] ${columns === 3 ? "lg:auto-cols-[calc((100%_-_2rem)/3)]" : ""} ${twoRows ? "sm:grid-rows-2" : ""} ${items.length === 1 ? "sm:justify-center" : ""}`}>
      {items.map(item => <TestimonialCard key={item.id} item={item} />)}
    </ul>
    {pages.length > 1 && <div className="mt-4 flex items-center justify-center gap-3">
      <button type="button" aria-label="Previous testimonials" disabled={page === 0} onClick={() => goTo(page - 1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink/10 bg-card text-ink transition-colors hover:bg-brand hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"><ChevronLeft size={20} aria-hidden="true" /></button>
      <div className="flex max-w-full flex-wrap justify-center gap-1" aria-label="Testimonial pages">
        {pages.map((_, i) => <button key={i} type="button" aria-label={`Go to testimonial page ${i + 1}`} aria-current={i === page ? "page" : undefined} onClick={() => goTo(i)} className="grid h-11 min-w-8 place-items-center px-0.5"><span className={`h-1 w-5 rounded-full transition-colors ${i === page ? "bg-brand-dark" : "bg-ink/20"}`} /></button>)}
      </div>
      <button type="button" aria-label="Next testimonials" disabled={page === pages.length - 1} onClick={() => goTo(page + 1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink/10 bg-card text-ink transition-colors hover:bg-brand hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"><ChevronRight size={20} aria-hidden="true" /></button>
    </div>}
  </>;
}

export default function Testimonials({ items }: { items: Testimonial[] }) {
  const copy = useSiteCopy();
  const available = tabs.filter(t => items.some(i => i.kind === t.key));
  const [selected, setSelected] = useState<"client" | "student">("client");
  const active = available.some(t => t.key === selected) ? selected : available[0]?.key;
  if (!active) return null;
  const current = items.filter(i => i.kind === active).sort((a,b) => (a.order ?? 0) - (b.order ?? 0));
  return <section id="testimonials" aria-labelledby="testimonials-heading" className="bg-page py-10 md:py-14" style={{ backgroundImage: "radial-gradient(ellipse at 80% 35%, rgb(var(--brand-rgb) / 0.09), transparent 60%)" }}>
    <div className="mx-auto max-w-7xl px-5 md:px-8">
      <header className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-dark"><SiteText name="copy_home_testimonials_testimonials" /></p>
        <h2 id="testimonials-heading" className="mt-2 text-2xl font-semibold tracking-tight text-ink md:text-3xl"><SiteText name="copy_home_testimonials_what_people_say_about_me" /></h2>
        {available.length > 1 && <div role="group" aria-label="Testimonial audience" className="mt-5 inline-flex max-w-full flex-wrap justify-center rounded-full bg-card p-1">
          {available.map(t => <button key={t.key} type="button" aria-pressed={active === t.key} onMouseEnter={() => setSelected(t.key)} onFocus={() => setSelected(t.key)} onClick={() => setSelected(t.key)} className={`min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-colors ${active === t.key ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>{copy[t.key === "client" ? "copy_home_testimonials_client" : "copy_home_testimonials_student"]}</button>)}
        </div>}
      </header>
      <TestimonialCarousel key={active} items={current} />
      <div className="mt-6 text-center"><Link href="/testimonials" className="inline-flex rounded-full border border-brand-dark px-5 py-3 text-sm font-semibold text-brand-dark transition hover:bg-brand/10">Leave a testimonial</Link></div>
    </div>
  </section>;
}
