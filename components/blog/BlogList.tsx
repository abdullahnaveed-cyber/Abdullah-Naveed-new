"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { PostMeta } from "@/lib/blog";

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function BlogList({ posts }: { posts: PostMeta[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const cats = useMemo(() => ["All", ...Array.from(new Set(posts.map((p) => p.category)))], [posts]);
  const shown = posts.filter(
    (p) => (cat === "All" || p.category === cat) && `${p.title} ${p.description}`.toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <div className="mx-auto max-w-7xl px-5 pb-20 md:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {cats.map((c) => (
            <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)}
              className={cn("rounded-full px-4 py-2 text-sm font-medium transition-colors", cat === c ? "bg-ink text-white" : "bg-white text-muted hover:text-ink")}>
              {c}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="blog-search" className="sr-only">Search articles</label>
          <input id="blog-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles" className="w-full rounded-full border border-line bg-white px-5 py-2.5 text-sm md:w-72" />
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="mt-10 text-muted">No articles match your search.</p>
      ) : (
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} data-cta="blog-card" className="flex h-full flex-col rounded-panel bg-card p-6 transition duration-300 hover:-translate-y-1 motion-reduce:hover:translate-y-0">
                <p className="text-xs text-muted">{p.category} · {fmt(p.date)} · {p.readingMinutes} min read</p>
                <h2 className="mt-2 text-xl font-semibold leading-snug tracking-tight">{p.title}</h2>
                <p className="mt-2 text-sm text-muted">{p.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
