import { PublicGeoSection } from "@/components/seo/PublicGeoSection";
import { SiteText } from "@/components/edit/SiteText";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUpRight, BookOpen } from "@/components/icons/FilledIcons";
import { NOINDEX } from "@/data/site";
import { buildPageMetadata } from "@/lib/page-seo";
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
const description = "Explore published articles.";
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = await searchParams;
  const page = typeof q.page === "string" && /^\d{1,6}$/.test(q.page) ? Math.max(1,Number(q.page)) : 1;
  const meta = await buildPageMetadata("blog", { description, path: q.q||q.category?"/blog":blogHref("","",page), pageNumber: q.q||q.category?1:page });
  const posts = await getPosts();
  return q.q||q.category||posts.length===0 ? { ...meta, robots: { index:false, follow:!NOINDEX } } : meta;
}
export default async function BlogPage({ searchParams }: Props) {
  const [posts,page,query] = await Promise.all([getPosts(),getPage("blog"),searchParams]);
  if (page?.visible===false) notFound();
  const a = blogArchive(posts,query);
  const latest = a.latest;
  return <div className={s.page}>
    <JsonLd data={breadcrumb([["Home","/"],["Blog","/blog"]])}/>
    <section className={`${s.container} ${s.hero} mx-auto max-w-7xl px-5 md:px-8 site-page-hero`} aria-labelledby="blog-heading">
      <nav className={`${s.breadcrumb} site-page-hero-breadcrumb`} aria-label="Breadcrumb"><Link href="/"><SiteText name="copy_blog_blog_home" /></Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_blog_blog_blog" /></span></nav>
      <div className={`${s.heroGrid} site-page-hero-grid`}><div><p className={`${s.eyebrow} site-page-hero-eyebrow`}><SiteText name="copy_blog_blog_ideas_strategy_perspective" /></p><h1 id="blog-heading"><SiteText name="copy_blog_blog_insights" /><br/><SiteText name="copy_blog_blog_perspectives" /><span className={s.accent}>.</span></h1><p className={`${s.intro} site-page-hero-intro`}><SiteText name="copy_blog_blog_short_practical_articles_on_brand_strategy_ai_marketin" /></p><div className={`${s.actions} site-page-hero-actions`}><a className={s.primary} href="#articles"><SiteText name="copy_blog_blog_explore_articles" />{" "}<ArrowDown size={18}/></a><Link className={s.secondary} href="/contact#book" data-cta="blog-hero"><SiteText name="copy_blog_blog_book_free_call" />{" "}<ArrowUpRight size={17}/></Link></div><dl className={s.stats}><div><dt><SiteText name="copy_blog_blog_articles" /></dt><dd>{posts.length}</dd></div><div><dt><SiteText name="copy_blog_blog_topics" /></dt><dd>{a.categories.length}</dd></div></dl></div>
      {latest?<article className={`${s.spotlight} site-page-hero-panel site-page-hero-media`}><Link href={`/blog/${latest.slug}`} className={s.spotlightLink}><BlogVisual post={latest} eager/><div className={s.spotlightCopy}><p className={s.lightLabel}><SiteText name="copy_blog_blog_latest_article" /></p><p className={s.spotlightCategory}>{latest.category}</p><h2>{latest.title}</h2><PostMetaLine post={latest}/><span className={s.lightLink}><SiteText name="copy_blog_blog_read_article" />{" "}<ArrowUpRight size={18}/></span></div></Link></article>:<aside className={`${s.spotlight} ${s.heroPanel} site-page-hero-panel`}><BookOpen size={40}/><p className={s.lightLabel}><SiteText name="copy_blog_blog_ideas_worth_exploring" /></p><p className={s.panelTitle}><SiteText name="copy_blog_blog_a_space_for_practical_perspectives" /></p><p><SiteText name="copy_blog_blog_new_articles_will_appear_here_as_they_are_published" /></p></aside>}</div>
      {a.categories.length>0&&<nav className={s.chapters} aria-label="Explore topics">{a.categories.map(c=><Link key={c} href={`${blogHref(c)}#articles`}>{c}<ArrowUpRight size={14}/></Link>)}</nav>}
    </section>
    <BlogList posts={posts} query={query}/>
    <section className={`${s.container} ${s.section}`}><div className={s.cta}><div><p className={s.lightLabel}><SiteText name="copy_blog_hero_and_navigation_put_ideas_into_practice" /></p><h2><SiteText name="copy_blog_hero_and_navigation_want_help_applying_what_you_ve_learned" /></h2><p><SiteText name="copy_blog_hero_and_navigation_explore_consulting_or_find_the_right_training_for_your" /></p></div><div className={s.actions}><Link href="/consulting" className={s.primary}><SiteText name="copy_blog_hero_and_navigation_explore_consulting" />{" "}<ArrowUpRight size={16}/></Link><Link href="/training" className={s.secondary}><SiteText name="copy_blog_hero_and_navigation_explore_training" />{" "}<ArrowUpRight size={16}/></Link></div></div></section>
  
      <PublicGeoSection pageKey="blog" />
    </div>;
}
