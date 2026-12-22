import { getPublicEntity } from "@/lib/public-entity";
import { SiteText } from "@/components/edit/SiteText";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ArrowLeft, ArrowUpRight, UserRound } from "@/components/icons/FilledIcons";
import { buildMetadata } from "@/lib/seo";
import { articleLd, breadcrumb, siteGraphFromSettings } from "@/lib/jsonld";
import { getSettings } from "@/lib/settings";
import { getPost, getPosts } from "@/lib/blog";
import { getPage } from "@/lib/pages";
import { slugify } from "@/lib/slug";
import { photoSrc } from "@/lib/photo";
import { site } from "@/data/site";
import { JsonLd } from "@/components/JsonLd";
import { PlainMarkdown } from "@/components/blog/PlainMarkdown";
import { BlogCard, PostMetaLine } from "@/components/blog/BlogCard";
import { blogHref } from "@/lib/blog-view";
import { decodeRich } from "@/lib/rich-content";
import { RichBody } from "@/components/content/RichBody";
import s from "../blog.module.css";
export const dynamic = "force-dynamic";
type Params = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Params) {
  const [post,page] = await Promise.all([getPost((await params).slug),getPage("blog")]);
  if (!post||page?.visible===false) notFound();
  const meta = buildMetadata({ title:post.title,description:post.description,seo:post,path:`/blog/${post.slug}` });
  return { ...meta, openGraph: { ...meta.openGraph, type:"article" as const, ...(Number.isFinite(Date.parse(post.date))?{publishedTime:new Date(post.date).toISOString()}: {}) } };
}
const text = (n: ReactNode): string => typeof n === "string" ? n : Array.isArray(n) ? n.map(text).join("") : "";
const components = {h2: ({children}:{children?:ReactNode})=><h2 id={slugify(text(children))}>{children}</h2>,h3: ({children}:{children?:ReactNode})=><h3 id={slugify(text(children))}>{children}</h3>,};
export default async function PostPage({ params }: Params) {
  const [post,page,cfg,entity] = await Promise.all([getPost((await params).slug),getPage("blog"),getSettings(),getPublicEntity()]);
  if (!post||page?.visible===false) notFound();
  const others=(await getPosts()).filter(p=>p.slug!==post.slug);
  const related=[...others.filter(p=>p.category===post.category),...others.filter(p=>p.category!==post.category)].slice(0,3);
  const { content, headings, format, richBody, ...meta }=post;const rich=decodeRich(richBody);
  const photo=photoSrc(cfg.storyImage)||photoSrc(cfg.heroImage);
  const toc=headings.filter((h,i)=>h.id&&headings.findIndex(x=>x.id===h.id)===i);
  const name=cfg.heroName||site.name;
  return <div className={s.page}>
    <JsonLd data={siteGraphFromSettings(cfg, entity)}/><JsonLd data={articleLd(meta)}/><JsonLd data={breadcrumb([["Home","/"],["Blog","/blog"],[post.title,`/blog/${post.slug}`]])}/>
    <article className={`${s.container} ${s.hero}`} aria-labelledby="post-title">
      <nav className={s.breadcrumb} aria-label="Breadcrumb"><Link href="/"><SiteText name="copy_blog_detail_template_home" /></Link><span aria-hidden="true">/</span><Link href="/blog"><SiteText name="copy_blog_detail_template_blog" /></Link><span aria-hidden="true">/</span><span aria-current="page"><SiteText name="copy_blog_detail_template_article" /></span></nav>
      <header className={s.articleHero}><Link className={s.eyebrow} href={`${blogHref(post.category)}#articles`}>{post.category}</Link><h1 id="post-title">{post.title}</h1>{post.description&&<p className={s.intro}>{post.description}</p>}<div className={s.byline}><Link href="/about" className={s.bylineAuthor}>{photo?<img decoding="async" loading="lazy" src={photo} alt=""/>:<span className={s.avatar}><UserRound size={19}/></span>}<span>{name}</span></Link><PostMetaLine post={post}/></div></header>
      {post.image&&<figure className={s.cover}><img loading="lazy" src={post.image} alt="" decoding="async"/></figure>}
      <div className={`${s.readGrid} ${toc.length>=2?s.withToc:""}`}>
        {toc.length>=2&&<aside className={s.toc}><nav aria-label="Table of contents"><p className={s.eyebrow}><SiteText name="copy_blog_detail_template_in_this_article" /></p><ol>{toc.map(h=><li key={h.id} className={h.level===3?s.subHeading:undefined}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol></nav><Link href="/blog#articles" className={s.back}><ArrowLeft size={16}/> {" "}<SiteText name="copy_blog_detail_template_all_articles" /></Link></aside>}
        <div className={s.reading}><div className={`prose-lite ${s.prose}`}>{rich!==null?<RichBody blocks={rich}/>:format==="md"?<PlainMarkdown source={content}/>:<MDXRemote source={content} components={components}/>}</div><aside className={s.author} aria-label="About the author">{photo?<img decoding="async" src={photo} alt="" loading="lazy"/>:<span className={s.authorAvatar}><UserRound size={30}/></span>}<div><p className={s.eyebrow}><SiteText name="copy_blog_detail_template_about_the_author" /></p><h2>{name}</h2>{cfg.heroRoles && <p>{cfg.heroRoles.split("\n").map(r=>r.trim()).filter(Boolean).join(" · ")}</p>}<Link className={s.readLink} href="/about"><SiteText name="copy_blog_detail_template_explore_my_profile" />{" "}<ArrowUpRight size={17}/></Link></div></aside><Link href="/blog#articles" className={s.back}><ArrowLeft size={16}/> {" "}<SiteText name="copy_blog_detail_template_back_to_articles" /></Link></div>
      </div>
    </article>
    {related.length>0&&<section className={s.archive} aria-labelledby="related-heading"><div className={`${s.container} ${s.section}`}><header className={s.sectionHead}><div><p className={s.eyebrow}><SiteText name="copy_blog_related_keep_exploring" /></p><h2 id="related-heading"><SiteText name="copy_blog_related_related_articles" /></h2></div><Link className={s.secondary} href="/blog#articles"><SiteText name="copy_blog_related_all_articles" />{" "}<ArrowUpRight size={16}/></Link></header><ul className={s.grid}>{related.map(p=><BlogCard key={p.slug} post={p}/>)}</ul></div></section>}
    <section className={`${s.container} ${s.section}`}><div className={s.cta}><div><p className={s.lightLabel}><SiteText name="copy_blog_detail_template_from_insight_to_action" /></p><h2><SiteText name="copy_blog_detail_template_want_help_applying_this" /></h2><p><SiteText name="copy_blog_detail_template_book_a_free_call_and_we_ll_look_at_your_situation" /></p></div><Link href="/contact#book" data-cta="blog-post-band" className={s.primary}><SiteText name="copy_blog_detail_template_book_free_call" />{" "}<ArrowUpRight size={17}/></Link></div></section>
  </div>;
}
