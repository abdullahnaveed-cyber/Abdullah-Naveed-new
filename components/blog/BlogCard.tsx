import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { ArrowUpRight, BookOpen } from "@/components/icons/FilledIcons";
import type { PostMeta } from "@/lib/blog";
import { blogDate } from "@/lib/blog-view";
import s from "@/app/blog/blog.module.css";

export function BlogVisual({ post, eager = false }: { post: PostMeta; eager?: boolean }) {
  return <div className={s.visual}>{post.image ? <img src={post.image} alt="" loading={eager ? "eager" : "lazy"} decoding="async" /> : <span className={s.fallback} aria-hidden="true"><BookOpen size={44}/><span>{post.category || "Insights"}</span></span>}</div>;
}
export function PostMetaLine({ post }: { post: PostMeta }) {
  const date = blogDate(post.date);
  return <p className={s.meta}>{date && <><time dateTime={post.date}>{date}</time><span aria-hidden="true"> · </span></>}<span>{post.readingMinutes} {" "}<SiteText name="copy_blog_blog_card_min_read" /></span></p>;
}
export function BlogCard({ post }: { post: PostMeta }) {
  return <li className={s.card}><Link href={`/blog/${post.slug}`} data-cta="blog-card" className={s.cardLink}>
    <BlogVisual post={post}/><div className={s.cardCopy}><p className={s.eyebrow}>{post.category}</p><h3>{post.title}</h3><PostMetaLine post={post}/>{post.description&&<p className={s.excerpt}>{post.description}</p>}<span className={s.readLink}><SiteText name="copy_blog_blog_card_read_article" />{" "}<ArrowUpRight size={17} aria-hidden="true"/></span></div>
  </Link></li>;
}
