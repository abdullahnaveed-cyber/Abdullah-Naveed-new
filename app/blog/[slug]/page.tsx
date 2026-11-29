import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { buildMetadata } from "@/lib/seo";
import { articleLd, breadcrumb, siteGraphFromSettings } from "@/lib/jsonld";
import { getSettings } from "@/lib/settings";
import { getPost, getPosts } from "@/lib/blog";
import { slugify } from "@/lib/slug";
import { site } from "@/data/site";
import { JsonLd } from "@/components/JsonLd";
import { CtaBand } from "@/components/layout/PageParts";
import { PlainMarkdown } from "@/components/blog/PlainMarkdown";

export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params) {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return buildMetadata({ title: post.title, description: post.description, path: `/blog/${post.slug}` });
}

const text = (n: ReactNode): string => (typeof n === "string" ? n : Array.isArray(n) ? n.map(text).join("") : "");
const components = {
  h2: ({ children }: { children?: ReactNode }) => <h2 id={slugify(text(children))}>{children}</h2>,
  h3: ({ children }: { children?: ReactNode }) => <h3 id={slugify(text(children))}>{children}</h3>,
};
const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function PostPage({ params }: Params) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const all = await getPosts();
  const others = all.filter((p) => p.slug !== post.slug);
  const related = [...others.filter((p) => p.category === post.category), ...others.filter((p) => p.category !== post.category)].slice(0, 2);
  const { content, headings, format, ...meta } = post;
  const cfg = await getSettings();

  return (
    <>
      <JsonLd data={siteGraphFromSettings(cfg)} />
      <JsonLd data={articleLd(meta)} />
      <JsonLd data={breadcrumb([["Home", "/"], ["Blog", "/blog"], [post.title, `/blog/${post.slug}`]])} />
      <article className="mx-auto max-w-3xl px-5 pb-12 pt-32 md:px-8 md:pt-40">
        <header>
          <p className="text-sm text-muted">{post.category} · {fmt(post.date)} · {post.readingMinutes} min read</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">{post.title}</h1>
          <p className="mt-4 text-lg text-muted">{post.description}</p>
        </header>
        {headings.length >= 2 && (
          <nav aria-label="Table of contents" className="mt-8 rounded-card bg-card p-5">
            <p className="text-sm font-semibold">In this article</p>
            <ol className="mt-2 space-y-1 text-sm">
              {headings.map((h) => (
                <li key={h.id} className={h.level === 3 ? "pl-4" : ""}><a href={`#${h.id}`} className="text-muted hover:text-ink">{h.text}</a></li>
              ))}
            </ol>
          </nav>
        )}
        <div className="prose-lite mt-6">{format === "md" ? <PlainMarkdown source={content} /> : <MDXRemote source={content} components={components} />}</div>
        <aside aria-label="About the author" className="mt-12 rounded-panel bg-card p-6">
          <p className="font-semibold">{site.name}</p>
          <p className="mt-1 text-sm text-muted">{site.positioning}. Based in {site.location}.</p>
          <Link href="/about" className="mt-3 inline-block text-sm underline">More about me</Link>
        </aside>
      </article>
      {related.length > 0 && (
        <section aria-labelledby="related" className="mx-auto max-w-3xl px-5 pb-8 md:px-8">
          <h2 id="related" className="mb-4 text-xl font-semibold tracking-tight">Related articles</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {related.map((p) => (
              <li key={p.slug}><Link href={`/blog/${p.slug}`} className="block rounded-card bg-card p-5 hover:-translate-y-0.5"><p className="text-xs text-muted">{p.category}</p><p className="mt-1 font-medium leading-snug">{p.title}</p></Link></li>
            ))}
          </ul>
        </section>
      )}
      <CtaBand title="Want help applying this?" text="Book a free call and we'll look at your situation." cta={{ label: "Book Free Call", href: "/contact", id: "blog-post-band" }} />
    </>
  );
}
