import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { getPosts } from "@/lib/blog";
import { getPage } from "@/lib/pages";
import { PageHero } from "@/components/layout/PageParts";
import { BlogList } from "@/components/blog/BlogList";

export const metadata = buildMetadata({ title: "Blog", description: "Articles on brand strategy, AI marketing and e-commerce by Abdullah Naveed.", path: "/blog" });

export const revalidate = 60;

export default async function BlogPage() {
  const [posts, page] = await Promise.all([getPosts(), getPage("blog")]);
  if (page?.visible === false) notFound();

  return (
    <>
      <JsonLd data={breadcrumb([["Home", "/"], ["Blog", "/blog"]])} />
      <PageHero title="Blog" answer="Short, practical articles on brand strategy, AI marketing and e-commerce." cta={{ label: "Book Free Call", href: "/contact", id: "blog-hero" }} />
      <BlogList posts={posts} />
    </>
  );
}
