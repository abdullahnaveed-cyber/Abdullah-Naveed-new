import { SiteText } from "@/components/edit/SiteText";
import { SmartIcon } from "@/components/icons/SmartIcon";
import Link from "next/link";
import { ArrowUpRight } from "@/components/icons/FilledIcons";
import { activityDate, publicImage, type Activity } from "@/lib/activities";

export function ActivityCards({ items }: { items: Activity[] }) {
  return <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map(a => {
    const image = publicImage(a.image);
    return <li key={a.slug} className="flex min-w-0 flex-col rounded-panel bg-card p-5 md:p-6">
      <Link href={`/activities/${a.slug}`} aria-label={`View ${a.title}`} className="mb-4 block overflow-hidden rounded-card">
        {image ? <img decoding="async" src={image} alt={a.title} loading="lazy" className="aspect-[4/3] w-full object-cover" /> : <div className="grid aspect-[4/3] place-items-center bg-page text-brand-dark"><SmartIcon title={a.title} secondary={a.category} context="activity" fields={a} size={36}/></div>}
      </Link>
      <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-dark"><SmartIcon title={a.title} secondary={a.category} context="activity" fields={a} size={18}/>{a.category}</p>
      <h3 className="text-lg font-semibold tracking-tight"><Link href={`/activities/${a.slug}`} className="hover:underline">{a.title}</Link></h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{a.summary}</p>
      <p className="mt-4 text-xs text-muted">{[activityDate(a.date), a.organization, a.location].filter(Boolean).join(" · ")}</p>
      <div className="mt-auto pt-4"><Link href={`/activities/${a.slug}`} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-medium hover:bg-brand-dark hover:text-white"><SiteText name="copy_activities_activity_cards_view_activity" />{" "}<ArrowUpRight size={15} aria-hidden="true" /></Link></div>
    </li>;
  })}</ul>;
}
