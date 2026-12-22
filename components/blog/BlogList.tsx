import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { NotifyCapture } from "@/components/NotifyCapture";
import { ArrowLeft, ArrowRight, Search } from "@/components/icons/FilledIcons";
import type { PostMeta } from "@/lib/blog";
import { blogArchive, blogHref, type BlogQuery } from "@/lib/blog-view";
import { BlogCard } from "./BlogCard";
import s from "@/app/blog/blog.module.css";

export function BlogList({ posts, query = {} }: { posts: PostMeta[]; query?: BlogQuery }) {
  const a = blogArchive(posts,query);
  return <section id="articles" className={s.archive} aria-labelledby="articles-heading"><div className={`${s.container} ${s.section}`}>
    <header className={s.sectionHead}><div><p className={s.eyebrow}><SiteText name="copy_blog_articles_the_article_archive" /></p><h2 id="articles-heading"><SiteText name="copy_blog_articles_explore_insights" /></h2></div><p><SiteText name="copy_blog_articles_find_practical_ideas_for_your_next_project_campaign_or" /></p></header>
    {posts.length>0 && <><div className={s.toolbar}><nav className={s.filters} aria-label="Filter by category">{["",...a.categories].map(c=><Link key={c||"all"} href={`${blogHref(c,a.q)}#articles`} className={s.pill} aria-current={c===a.category?"page":undefined}>{c||"All articles"}</Link>)}</nav>
      <form method="get" action="/blog#articles" className={s.searchForm}>{a.category&&<input type="hidden" name="category" value={a.category}/>}<label className={s.searchBox}><Search size={18} aria-hidden="true"/><span className={s.srOnly}><SiteText name="copy_blog_articles_search_articles" /></span><input type="search" name="q" defaultValue={a.q} maxLength={150} placeholder="Search articles…"/></label><button className={s.primary} type="submit"><SiteText name="copy_blog_articles_search" /></button></form></div>
      <div className={s.resultLine}><p>{a.total} {a.total===1?"article":"articles"}{a.q?` matching “${a.q}”`:""}</p>{(a.q||a.category)&&<Link href="/blog#articles"><SiteText name="copy_blog_articles_clear_filters" /></Link>}</div></>}
    {a.shown.length ? <ul className={s.grid}>{a.shown.map(post=><BlogCard key={post.slug} post={post}/>)}</ul> : <div className={s.empty}><Search size={28} aria-hidden="true"/><h3>{posts.length?"No matching articles":"New articles are coming soon"}</h3><p>{posts.length?"Try another search or category.":"New articles on brand strategy, AI marketing and training are being prepared. Leave your email and you will hear when the first ones publish — meanwhile explore free resources and courses."}</p>{posts.length?<Link className={s.secondary} href="/blog#articles">Show all articles</Link>:<><NotifyCapture label="Get notified when articles publish"/><div className="flex flex-wrap justify-center gap-2"><Link className={s.secondary} href="/resources">Free resources</Link><Link className={s.secondary} href="/training">Explore courses</Link></div></>}</div>}
    {a.totalPages>1&&<nav className={s.pagination} aria-label="Article pages">{a.page>1&&<Link className={s.secondary} href={`${blogHref(a.category,a.q,a.page-1)}#articles`}><ArrowLeft size={16}/> {" "}<SiteText name="copy_blog_articles_previous" /></Link>}<span><SiteText name="copy_blog_articles_page" />{" "}{a.page} {" "}<SiteText name="copy_blog_articles_of" />{" "}{a.totalPages}</span>{a.page<a.totalPages&&<Link className={s.secondary} href={`${blogHref(a.category,a.q,a.page+1)}#articles`}><SiteText name="copy_blog_articles_next" />{" "}<ArrowRight size={16}/></Link>}</nav>}
  </div></section>;
}
