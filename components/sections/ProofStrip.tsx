import { SiteText } from "@/components/edit/SiteText";
import { getSettings } from "@/lib/settings";
import { getAffiliations } from "@/lib/content";
import type { Affiliation } from "@/lib/home-content";

function OrgCard({ org }: { org: Affiliation }) {
  const isPast = org.status === "past";
  const content = <>
    {org.logo && <span className="grid h-7 w-11 shrink-0 place-items-center"><img decoding="async" src={org.logo} alt="" loading="lazy" className={`max-h-7 max-w-11 object-contain ${isPast ? "opacity-75 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" : ""}`} /></span>}
    <span title={org.name} className={`min-w-0 truncate whitespace-nowrap text-left leading-snug ${isPast ? `${org.logo ? "text-xs" : "text-sm"} font-normal text-muted group-hover:text-ink group-focus-visible:text-ink` : org.logo ? "text-xs text-muted" : "text-sm font-medium text-ink"}`}>{org.name}</span>
  </>;
  const cls = "group inline-flex min-h-11 w-fit max-w-full min-w-0 items-center justify-center gap-2 rounded-full bg-card px-3 py-1.5 transition duration-300 hover:-translate-y-1 hover:bg-brand/25 hover:shadow-[0_18px_40px_-20px_rgba(15,17,21,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0";
  return <li className="w-fit max-w-full min-w-0">
    {org.href ? <a href={org.href} target="_blank" rel="noopener noreferrer" className={`${cls} focus-visible:bg-brand/25 focus-visible:ring-2 focus-visible:ring-brand`}>{content}</a> : <div className={cls}>{content}</div>}
  </li>;
}
export async function ProofStrip() {
  const [orgs, cfg] = await Promise.all([getAffiliations(), getSettings()]);
  if (!orgs.length) return null;
  const groups = [{ title: cfg.copy_home_affiliations_current, items: orgs.filter(a => a.status === "current") }, { title: cfg.copy_home_affiliations_past, items: orgs.filter(a => a.status === "past") }];
  return <section id="affiliations" aria-labelledby="affiliations-heading" className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
    <h2 id="affiliations-heading" className="text-2xl font-semibold tracking-tight md:text-3xl"><SiteText name="copy_home_affiliations_professional_affiliations" /></h2>
    <p className="mt-2 text-sm text-muted"><SiteText name="copy_home_affiliations_organizations_i_have_worked_with_throughout_my_profess" /></p>
    {groups.filter(g => g.items.length).map(g => <div key={g.title} className="mt-5">
      <h3 className="mb-2.5 text-sm font-medium text-muted">{g.title}</h3>
      <ul className="flex flex-wrap gap-2 sm:gap-3">{g.items.map((org, i) => <OrgCard key={`${org.name}-${i}`} org={org} />)}</ul>
    </div>)}
  </section>;
}
