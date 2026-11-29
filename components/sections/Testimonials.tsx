"use client";

import { useMemo, useState } from "react";

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role?: string;
  kind: "client" | "student";
  order?: number;
};

type Props = {
  items: Testimonial[];
};

const tabs = [
  { key: "client", label: "From clients" },
  { key: "student", label: "From students" },
] as const;

export default function Testimonials({ items }: Props) {
  const available = useMemo(
    () =>
      tabs.filter((t) => items.some((i) => i.kind === t.key)),
    [items]
  );

  const [active, setActive] = useState<"client" | "student">(
    available[0]?.key ?? "client"
  );

  if (!items || items.length === 0 || available.length === 0) return null;

  const current = items
    .filter((i) => i.kind === active)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section aria-labelledby="testimonials-heading" className="py-16">
      <div className="mx-auto max-w-6xl px-6">
        <h2
          id="testimonials-heading"
          className="text-3xl font-semibold text-slate-900"
        >
          What people say
        </h2>

        {available.length > 1 && (
          <div role="tablist" className="mt-6 inline-flex rounded-full bg-white p-1 shadow-sm">
            {available.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={active === t.key}
                onClick={() => setActive(t.key)}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  active === t.key
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {current.map((t) => (
            <li
              key={t.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <p className="text-slate-700">“{t.quote}”</p>
              <p className="mt-4 text-sm font-semibold text-slate-900">{t.name}</p>
              {t.role && <p className="text-sm text-slate-500">{t.role}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
