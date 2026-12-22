import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { EditableSection } from "@/components/EditableSection";

type Cta = { label: string; href: string; id: string };

export function PageHero({ title, answer, cta, editId }: { title: string; answer: string; cta?: Cta; editId?: string }) {
  const hero = (
    <section className="mx-auto max-w-7xl px-5 pb-10 pt-32 md:px-8 md:pb-14 md:pt-40">
      <h1 className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">{title}</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted">{answer}</p>
      {cta && <div className="mt-8"><Button href={cta.href} data-cta={cta.id}>{cta.label}</Button></div>}
    </section>
  );
  if (!editId) return hero;
  return <EditableSection id={editId} label={`${title}: heading`}>{hero}</EditableSection>;
}

export function PageSection({ id, title, children }: { id: string; title: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
      <h2 id={id} className="mb-6 text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
      {children}
    </section>
  );
}

export function CtaBand({ title, text, cta }: { title: string; text: string; cta: Cta }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
      <div className="flex flex-col items-start justify-between gap-6 rounded-panel bg-navy p-8 text-white md:flex-row md:items-center md:p-12">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h2>
          <p className="mt-2 max-w-md text-white/70">{text}</p>
        </div>
        <Button href={cta.href} data-cta={cta.id}>{cta.label}</Button>
      </div>
    </section>
  );
}

export function CardGrid({ items, cols = 3 }: { items: { title: string; text: string; meta?: string; list?: string[]; cta?: Cta; image?: string; badge?: boolean }[]; cols?: 2 | 3 }) {
  return (
    <ul className={`grid gap-4 ${cols === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
      {items.map((i) => (
        <li key={i.title} className="group relative flex flex-col rounded-panel bg-card p-6 transition duration-300 hover:bg-brand/25">
          {i.badge && (
            <span className="absolute right-3 top-3 z-10 flex overflow-hidden rounded-full text-[10px] font-bold uppercase tracking-wide">
              <span className="bg-[#1a1d21] px-2.5 py-1 text-white">Admission</span>
              <span className="bg-brand px-2.5 py-1 text-[#1a1d21]">Open</span>
            </span>
          )}
          {i.image && (
            <div className="mb-4 aspect-[4/3] w-full overflow-hidden rounded-card">
              <img decoding="async" loading="lazy" src={i.image} alt={i.title} className="h-full w-full object-cover" />
            </div>
          )}
          <h3 className="text-lg font-semibold tracking-tight">{i.title}</h3>
          <p className="mt-2 text-sm text-muted">{i.text}</p>
          {i.list && i.list.length > 0 && (
            <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted">
              {i.list.map((t) => <li key={t}>{t}</li>)}
            </ul>
          )}
          {i.meta && <p className="mt-auto pt-4 text-xs font-medium uppercase tracking-wide text-muted">{i.meta}</p>}
          {i.cta && <div className={i.meta ? "mt-4" : "mt-auto pt-4"}><Button href={i.cta.href} data-cta={i.cta.id}>{i.cta.label}</Button></div>}
        </li>
      ))}
    </ul>
  );
}
