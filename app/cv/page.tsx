import type { Metadata } from "next";
import { getSiteContent } from "@/lib/site-content";
import { getRoles, type RoleItem } from "@/lib/roles";
import { getProfile } from "@/lib/profile-data";
import { photoSrc } from "@/lib/photo";
import { PrintButton } from "@/components/cv/PrintButton";

export const metadata: Metadata = { title: "CV | Abdullah Naveed", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

function Heading({ children }: { children: string }) {
  return (
    <div className="mb-3 flex items-center justify-between bg-navy px-4 py-2 text-white">
      <span className="text-sm font-bold uppercase tracking-wide">{children}</span>
      <span className="h-3 w-3 rounded-sm bg-brand" aria-hidden="true" />
    </div>
  );
}

function Job({ r }: { r: RoleItem }) {
  const period = r.start ? `${r.start} – ${r.end || "Present"}` : "";
  return (
    <div className="border-b border-line pb-4 last:border-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-bold uppercase tracking-tight">{r.role || r.org}</p>
        {period && <p className="text-sm font-semibold text-brand">{period}</p>}
      </div>
      <p className="text-sm text-muted">{r.org}</p>
      {r.note && <p className="mt-1 text-sm">{r.note}</p>}
      {r.details.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
          {r.details.map((d, i) => <li key={i}>{d}</li>)}
        </ul>
      )}
    </div>
  );
}

export default async function CvPage() {
  const [site, roles, profile] = await Promise.all([getSiteContent(), getRoles(), getProfile()]);
  const name = site.heroName || "Abdullah Naveed";
  const photo = photoSrc(site.storyImage) ?? photoSrc(site.heroImage);
  const jobs = [...roles.current, ...roles.past];

  return (
    <main className="mx-auto max-w-[920px] bg-white px-5 pb-12 pt-32 text-ink md:px-8 md:pt-40 print:px-0 print:pt-2">
      <style>{`@media print { @page { size: A4; margin: 8mm; } header, footer, nav { display: none !important; } }`}</style>

      <div className="mb-6 flex justify-end print:hidden"><PrintButton /></div>

      <header className="grid overflow-hidden rounded-panel md:grid-cols-[260px_1fr]">
        <div className="flex min-h-[220px] items-end bg-brand/80">
          {photo && <img src={photo} alt={name} className="h-full w-full object-cover" />}
        </div>
        <div className="bg-navy p-6 text-white">
          <h1 className="text-4xl font-bold uppercase leading-tight tracking-tight md:text-5xl">{name}</h1>
          {profile.title && <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-brand">{profile.title}</p>}
          <ul className="mt-5 space-y-1.5 text-sm text-white/80">
            {site.phone && <li>{site.phone}</li>}
            {site.email && <li>{site.email}</li>}
            {site.linkedin && <li>{site.linkedin}</li>}
            {profile.address && <li>{profile.address}</li>}
          </ul>
        </div>
      </header>

      {profile.statement && (
        <section className="mt-8">
          <Heading>Professional statement</Heading>
          <p className="text-sm leading-relaxed">{profile.statement}</p>
        </section>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_1.7fr]">
        <aside className="space-y-8 bg-[#f1f0ee] p-5">
          {profile.education.length > 0 && (
            <section>
              <Heading>Education</Heading>
              <div className="space-y-4">
                {profile.education.map((e, i) => (
                  <div key={i}>
                    <p className="text-sm text-brand">{e.years}</p>
                    <p className="font-bold uppercase">{e.degree || e.institution}</p>
                    <p className="text-sm text-muted">{e.institution}</p>
                    {e.note && <p className="mt-1 text-xs font-semibold">{e.note}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {profile.certifications.length > 0 && (
            <section>
              <Heading>Certifications</Heading>
              <div className="space-y-4">
                {profile.certifications.map((c, i) => (
                  <div key={i}>
                    <p className="font-bold">{c.title}{c.issuer && <span className="font-normal text-muted"> · {c.issuer}</span>}{(c.issueDate || c.year) && <span className="font-normal text-muted"> ({c.issueDate || c.year})</span>}</p>
                    {c.details.length > 0 && (
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
                        {c.details.map((d, j) => <li key={j}>{d}</li>)}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {profile.skills.length > 0 && (
            <section>
              <Heading>Technical skills</Heading>
              <div className="space-y-3">
                {profile.skills.map((g, i) => (
                  <div key={i}>
                    <p className="text-sm font-bold">{g.title}</p>
                    <p className="text-sm text-muted">{g.items.join(" · ")}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {profile.expertise.length > 0 && (
            <section>
              <Heading>Expertise</Heading>
              <p className="text-sm">{profile.expertise.map((x) => x.title).join(" · ")}</p>
            </section>
          )}
        </aside>

        <div className="space-y-8">
          {jobs.length > 0 && (
            <section>
              <Heading>Work experience</Heading>
              <div className="space-y-4">{jobs.map((r, i) => <Job key={i} r={r} />)}</div>
            </section>
          )}

          {profile.achievements.length > 0 && (
            <section>
              <Heading>Achievements</Heading>
              <div className="space-y-3">
                {profile.achievements.map((a, i) => (
                  <div key={i}>
                    <p className="font-bold">{a.title}{a.year && <span className="font-normal text-brand"> · {a.year}</span>}</p>
                    {a.text && <p className="text-sm text-muted">{a.text}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
