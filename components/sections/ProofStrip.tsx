import { getAffiliations } from "@/lib/content";
import type { Affiliation } from "@/lib/home-content";

function OrgCard({ org }: { org: Affiliation }) {
  const content = <>
    {org.logo && <img src={org.logo} alt="" loading="lazy" className="h-8 w-full max-w-[112px] object-contain" />}
    <span className={`w-full break-words text-center leading-snug ${org.logo ? "text-xs text-muted" : "text-sm font-medium text-ink"}`}>{org.name}</span>
  </>;
  const cls = "flex h-full min-h-14 min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl bg-card px-3 py-2.5";
  return <li className="w-[calc((100%_-_0.5rem)/2)] max-w-[160px] min-w-0 sm:w-40">
    {org.href ? <a href={org.href} target="_blank" rel="noopener noreferrer" className={`${cls} hover:ring-1 hover:ring-brand focus-visible:ring-2 focus-visible:ring-brand`}>{content}</a> : <div className={cls}>{content}</div>}
  </li>;
}
export async function ProofStrip() {
  const orgs = await getAffiliations();
  if (!orgs.length) return null;
  const groups = [{ title: "Currently associated with", items: orgs.filter(a => a.status === "current") }, { title: "Previously associated with", items: orgs.filter(a => a.status === "past") }];
  return <section id="affiliations" aria-labelledby="affiliations-heading" className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
    <h2 id="affiliations-heading" className="text-2xl font-semibold tracking-tight md:text-3xl">Professional Affiliations</h2>
    <p className="mt-2 text-sm text-muted">Organizations I have worked with throughout my professional journey.</p>
    {groups.filter(g => g.items.length).map(g => <div key={g.title} className="mt-5">
      <h3 className="mb-2.5 text-sm font-medium text-muted">{g.title}</h3>
      <ul className="flex flex-wrap gap-2 sm:gap-3">{g.items.map((org, i) => <OrgCard key={`${org.name}-${i}`} org={org} />)}</ul>
    </div>)}
  </section>;
}
