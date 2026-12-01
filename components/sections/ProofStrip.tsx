import { getAffiliations } from "@/lib/content";
import type { Affiliation } from "@/lib/home-content";

function OrgCard({ org }: { org: Affiliation }) {
  const content = <>{org.logo && <img src={org.logo} alt="" loading="lazy" className="h-12 w-full max-w-[140px] object-contain" />}<span className={`text-center ${org.logo ? "text-xs text-muted" : "text-sm font-semibold text-ink"}`}>{org.name}</span></>;
  const cls = "flex min-h-24 h-full flex-col items-center justify-center gap-2 rounded-card bg-card p-4";
  return <li>{org.href ? <a href={org.href} target="_blank" rel="noopener noreferrer" className={`${cls} hover:ring-1 hover:ring-brand focus-visible:ring-2 focus-visible:ring-brand`}>{content}</a> : <div className={cls}>{content}</div>}</li>;
}
export async function ProofStrip() {
  const orgs = await getAffiliations();
  if (!orgs.length) return null;
  const groups = [{ title: "Currently associated with", items: orgs.filter(a => a.status === "current") }, { title: "Previously associated with", items: orgs.filter(a => a.status === "past") }];
  return <section id="affiliations" aria-labelledby="affiliations-heading" className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-14">
    <h2 id="affiliations-heading" className="text-2xl font-semibold tracking-tight md:text-3xl">Professional Affiliations</h2>
    <p className="mt-2 text-sm text-muted">Organizations I have worked with throughout my professional journey.</p>
    {groups.filter(g => g.items.length).map(g => <div key={g.title} className="mt-6">
      <h3 className="mb-3 text-sm font-medium text-muted">{g.title}</h3>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{g.items.map((org, i) => <OrgCard key={`${org.name}-${i}`} org={org} />)}</ul>
    </div>)}
  </section>;
}
