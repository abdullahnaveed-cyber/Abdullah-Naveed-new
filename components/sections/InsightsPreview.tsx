import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { ArrowUpRight, Newspaper } from "@/components/icons/FilledIcons";
import { getLatestPublishedPosts } from "@/lib/blog";
import { getPage } from "@/lib/pages";
import { Button } from "@/components/ui/button";
import { PageSection } from "@/components/layout/PageParts";

function dateLabel(value: string) {
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";
}
export async function InsightsPreview() {
  const [posts, page] = await Promise.all([getLatestPublishedPosts(), getPage("blog")]);
  if (page?.visible === false || !posts.length) return null;
  return <PageSection id="insights-heading" title={<SiteText name="copy_home_insights_insights_articles" />}>
    <p className="mb-6 text-sm text-muted"><SiteText name="copy_home_insights_practical_insights_on_branding_ai_marketing_and_e_comm" /></p>
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{posts.map(p => <li key={p.slug}>
      <Link href={`/blog/${p.slug}`} className="flex h-full min-w-0 flex-col rounded-panel bg-card p-5 transition hover:-translate-y-1 motion-reduce:hover:translate-y-0 md:p-6">
        {p.image ? <img decoding="async" src={p.image} alt="" loading="lazy" className="mb-4 aspect-video w-full rounded-card object-cover" /> : <div className="mb-4 grid aspect-video place-items-center rounded-card bg-page text-brand-dark" aria-hidden="true"><Newspaper size={36} /></div>}
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-dark">{p.category}</p>
        <h3 className="mt-2 text-lg font-semibold tracking-tight">{p.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{p.description}</p>
        <p className="mt-4 text-xs text-muted">{[dateLabel(p.date), `${p.readingMinutes} min read`].filter(Boolean).join(" · ")}</p>
        <span className="mt-auto flex items-center gap-2 pt-4 text-sm font-semibold text-ink"><SiteText name="copy_home_insights_read_article" />{" "}<ArrowUpRight size={16} aria-hidden="true" /></span>
      </Link>
    </li>)}</ul>
    <div className="mt-8"><Button href="/blog" data-cta="home-insights"><SiteText name="copy_home_insights_view_all_articles" /></Button></div>
  </PageSection>;
}
