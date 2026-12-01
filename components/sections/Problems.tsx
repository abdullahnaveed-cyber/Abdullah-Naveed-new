"use client";
import { useId, useState } from "react";
import { Target, Layers, TrendingUp, Clock, Palette, Rocket, Search, BookOpen } from "lucide-react";
import type { ProblemIcon } from "@/data/home";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ProblemCard = { title: string; text: string; icon: string; iconUrl?: string };

export type ProblemLabels = {
  heading: string;
  tabBusiness: string;
  tabStudents: string;
  ctaBusiness: string;
  ctaStudents: string;
};

const icons: Record<ProblemIcon, typeof Target> = {
  target: Target, layers: Layers, trending: TrendingUp, clock: Clock,
  palette: Palette, rocket: Rocket, search: Search, book: BookOpen,
};

// Recolour monochrome PNGs, including legacy uploads with a white background.
// Preserve source transparency and use inverse luminance to remove white pixels.
function ThemedProblemIcon({ src }: { src: string }) {
  const filterId = `problem-icon-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <>
      <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute" focusable="false">
        <defs>
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 0 1"
              result="inkMask"
            />
            <feComposite in="inkMask" in2="SourceAlpha" operator="in" result="iconMask" />
            <feFlood floodColor="currentColor" result="themeColor" />
            <feComposite in="themeColor" in2="iconMask" operator="in" />
          </filter>
        </defs>
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="h-5 w-5 object-contain" style={{ filter: `url("#${filterId}")` }} />
    </>
  );
}


export function Problems({
  items,
  labels,
}: {
  items: { business: ProblemCard[]; students: ProblemCard[] };
  labels: ProblemLabels;
}) {
  const tabs = [
    { id: "business", label: labels.tabBusiness, cta: { label: labels.ctaBusiness, href: "/contact", id: "problems-business" } },
    { id: "students", label: labels.tabStudents, cta: { label: labels.ctaStudents, href: "/training", id: "problems-students" } },
  ] as const;

  const [active, setActive] = useState<(typeof tabs)[number]["id"]>("business");
  const tab = tabs.find((t) => t.id === active)!;
  return (
    <section aria-labelledby="problems-heading" className="bg-white py-16 md:py-22">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-[1fr_1.4fr] md:px-8">
        <div>
          <h2 id="problems-heading" className="text-3xl font-semibold tracking-tight md:text-4xl">
            {labels.heading}
          </h2>
          <div role="tablist" aria-label="Audience" className="mt-6 inline-flex rounded-full bg-page p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={active === t.id}
                aria-controls="problems-panel"
                onMouseEnter={() => setActive(t.id)}
                onFocus={() => setActive(t.id)}
                onClick={() => setActive(t.id)}
                className={cn("rounded-full px-4 py-2 text-sm font-medium transition-colors", active === t.id ? "bg-ink text-white" : "text-muted hover:text-ink")}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="mt-8">
            <Button href={tab.cta.href} data-cta={tab.cta.id}>{tab.cta.label}</Button>
          </div>
        </div>
        <ul id="problems-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="grid gap-4 sm:grid-cols-2">
          {items[active].map((p, i) => {
            const Icon = icons[p.icon as ProblemIcon] ?? Target;
            return (
              <li key={i} className="group rounded-card bg-page p-5 transition duration-300 hover:-translate-y-1 hover:bg-brand/25 motion-reduce:hover:translate-y-0">
                <span className="relative isolate grid h-10 w-10 place-items-center rounded-full bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                  {p.iconUrl ? (
                    <ThemedProblemIcon src={p.iconUrl} />
                  ) : (
                    <Icon size={18} aria-hidden="true" />
                  )}
                </span>
                <h3 className="mt-6 font-semibold tracking-tight">{p.title}</h3>
                <p className="mt-1 text-sm text-muted">{p.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
