import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUpRight, BookOpen } from "@/components/icons/FilledIcons";
import { NOINDEX } from "@/data/site";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { getPosts } from "@/lib/blog";
import { getPage } from "@/lib/pages";
import { BlogList } from "@/components/blog/BlogList";
import { BlogVisual, PostMetaLine } from "@/components/blog/BlogCard";
import { blogArchive, blogHref, type BlogQuery } from "@/lib/blog-view";
import s from "./blog.module.css";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<BlogQuery> };
const description = "Practical articles on brand strategy, AI marketing and e-commerce by Abdullah Naveed.";
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = await searchParams;
  const page = typeof q.page === "string" && /^\d{1,6}$/.test(q.page) ? Math.max(1,Number(q.page)) : 1;
  const meta = buildMetadata({ title: page>1&&!q.q&&!q.category?`Blog – Page ${page}`:"Blog", description, path: q.q||q.category?"/blog":blogHref("","",page) });
  return q.q||q.category ? { ...meta, robots: { index:false, follow:!NOINDEX } } : meta;
}
export default async function BlogPage({ searchParams }: Props) {
  const [posts,page,query] = await Promise.all([getPosts(),getPage("blog"),searchParams]);
  if (page?.visible===false) notFound();
  const a = blogArchive(posts,query);
  const latest = a.latest;
  return <div className={s.page}>
    <JsonLd data={breadcrumb([["Home","/"],["Blog","/blog"]])}/>
    <section className={`${s.container} ${s.hero}`} aria-labelledby="blog-heading">
      <nav className={s.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Blog</span></nav>
      <div className={s.heroGrid}><div><p className={s.eyebrow}>Ideas · Strategy · Perspective</p><h1 id="blog-heading">Insights &amp;<br/>Perspectives<span className={s.accent}>.</span></h1><p className={s.intro}>Short, practical articles on brand strategy, AI marketing and e-commerce — ideas you can put to work.</p><div className={s.actions}><a className={s.primary} href="#articles">Explore articles <ArrowDown size={18}/></a><Link className={s.secondary} href="/contact" data-cta="blog-hero">Book free call <ArrowUpRight size={17}/></Link></div><dl className={s.stats}><div><dt>Articles</dt><dd>{posts.length}</dd></div><div><dt>Topics</dt><dd>{a.categories.length}</dd></div></dl></div>
      {latest?<article className={s.spotlight}><Link href={`/blog/${latest.slug}`} className={s.spotlightLink}><BlogVisual post={latest} eager/><div className={s.spotlightCopy}><p className={s.lightLabel}>Latest article</p><p className={s.spotlightCategory}>{latest.category}</p><h2>{latest.title}</h2><PostMetaLine post={latest}/><span className={s.lightLink}>Read article <ArrowUpRight size={18}/></span></div></Link></article>:<aside className={`${s.spotlight} ${s.heroPanel}`}><BookOpen size={40}/><p className={s.lightLabel}>Ideas worth exploring</p><p className={s.panelTitle}>A space for practical perspectives.</p><p>New articles will appear here as they are published.</p></aside>}</div>
      {a.categories.length>0&&<nav className={s.chapters} aria-label="Explore topics">{a.categories.map(c=><Link key={c} href={`${blogHref(c)}#articles`}>{c}<ArrowUpRight size={14}/></Link>)}</nav>}
    </section>
    <BlogList posts={posts} query={query}/>
    <section className={`${s.container} ${s.section}`}><div className={s.cta}><div><p className={s.lightLabel}>Put ideas into practice</p><h2>Want help applying what you've learned?</h2><p>Explore consulting or find the right training for your next step.</p></div><div className={s.actions}><Link href="/consulting" className={s.primary}>Explore consulting <ArrowUpRight size={16}/></Link><Link href="/training" className={s.secondary}>Explore training <ArrowUpRight size={16}/></Link></div></div></section>
  </div>;
}
