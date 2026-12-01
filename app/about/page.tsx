import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo";
import { breadcrumb, siteGraphFromSettings } from "@/lib/jsonld";
import { JsonLd } from "@/components/JsonLd";
import { EditableSection } from "@/components/EditableSection";
import { StatsRow } from "@/components/StatsRow";
import { PageHero, PageSection, CtaBand } from "@/components/layout/PageParts";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/settings";
import { getSiteContent } from "@/lib/site-content";
import { getPage } from "@/lib/pages";
import { getRoles, type RoleItem } from "@/lib/roles";
import { getProfile } from "@/lib/profile-data";
import { CertificationCard } from "@/components/credentials/CertificationCard";
import { photoSrc } from "@/lib/photo";
import { getCvConfig } from "@/lib/cv-data";

export const metadata = buildMetadata({
  title: "About",
  description: "Abdullah Naveed is a brand strategy and AI marketing consultant, e-commerce specialist and trainer in Karachi, Pakistan.",
  path: "/about",
});

export const dynamic = "force-dynamic";

const FALLBACK_INTRO = "I'm a brand strategy and AI marketing consultant, e-commerce specialist and trainer based in Karachi, Pakistan.";

function Card({ title, sub, meta, text, bullets = [] }: { title: string; sub?: string; meta?: string; text?: string; bullets?: string[] }) {
  return (
    <li className="rounded-card bg-card p-6">
      <p className="font-semibold tracking-tight">{title}</p>
      {sub && <p className="text-sm text-muted">{sub}</p>}
      {meta && <p className="mt-1 text-sm text-muted">{meta}</p>}
      {text && <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>}
      {bullets.length > 0 && (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
          {bullets.map((b, i) => <li key={i}>{b}</li>)}
        </ul>
      )}
    </li>
  );
}

function RoleCard({ r }: { r: RoleItem }) {
  const period = r.start ? `${r.start} – ${r.end || "Present"}` : "";
  return <Card title={r.role || r.org} sub={r.org} meta={period} text={r.note} bullets={r.details} />;
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((x, i) => <li key={i} className="rounded-full bg-card px-3 py-1.5 text-sm">{x}</li>)}
    </ul>
  );
}

export default async function AboutPage() {
  const [cfg, site, page, roles, profile, cvConfig] = await Promise.all([
    getSettings(), getSiteContent(), getPage("about"), getRoles(), getProfile(), getCvConfig().catch(() => null),
  ]);
  if (page?.visible === false) notFound();

  const intro = [site.aboutLead, site.aboutRest].filter(Boolean).join(" ") || FALLBACK_INTRO;
  const storyParagraphs = (site.storyText ?? "").split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const storyImage = photoSrc(site.storyImage);
  console.log("storyImage raw:", String(site.storyImage ?? "").slice(0, 60));
  console.log("storyImage src:", String(storyImage ?? "").slice(0, 60));
  console.log("storyText length:", (site.storyText ?? "").length);

  return (
    <>
      <JsonLd data={siteGraphFromSettings(cfg)} />
      <JsonLd data={breadcrumb([["Home", "/"], ["About", "/about"]])} />

      <PageHero
        title="About Abdullah Naveed"
        answer={intro}
        cta={{ label: "Book Free Call", href: "/contact", id: "about-hero" }}
        editId="about"
      />

      <StatsRow />

      {storyParagraphs.length > 0 && (
        <EditableSection id="story" label="About page: My story">
          <PageSection id="story" title="My story">
            <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-start">
              {storyImage && <img src={storyImage} alt="Abdullah Naveed" className="w-full rounded-panel object-cover" />}
              <div className={`max-w-2xl space-y-4 text-lg ${storyImage ? "" : "md:col-span-2"}`}>
                {storyParagraphs.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </div>
          </PageSection>
        </EditableSection>
      )}

      {profile.statement && (
        <PageSection id="statement" title="Professional statement">
          <p className="max-w-3xl text-lg leading-relaxed text-muted">{profile.statement}</p>
        </PageSection>
      )}

      {roles.current.length > 0 && (
        <PageSection id="current" title="What I do now">
          <ul className="grid gap-4 md:grid-cols-2">{roles.current.map((r, i) => <RoleCard key={i} r={r} />)}</ul>
        </PageSection>
      )}

      {roles.past.length > 0 && (
        <PageSection id="past" title="Past experience">
          <ul className="grid gap-4 md:grid-cols-2">{roles.past.map((r, i) => <RoleCard key={i} r={r} />)}</ul>
        </PageSection>
      )}

      {profile.expertise.length > 0 && (
        <PageSection id="expertise" title="Areas of expertise">
          <Chips items={profile.expertise.map((x) => x.title)} />
        </PageSection>
      )}

      {profile.education.length > 0 && (
        <PageSection id="education" title="Education">
          <ul className="grid gap-4 md:grid-cols-2">
            {profile.education.map((e, i) => (
              <Card key={i} title={e.degree || e.institution} sub={e.institution} meta={e.years} text={e.note} />
            ))}
          </ul>
        </PageSection>
      )}

      {profile.certifications.length > 0 && (
        <PageSection id="certifications" title="Certifications & Credentials">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {profile.certifications.map((c, i) => (
              <CertificationCard key={i} item={c} />
            ))}
          </ul>
        </PageSection>
      )}

      {profile.achievements.length > 0 && (
        <PageSection id="achievements" title="Achievements">
          <ul className="grid gap-4 md:grid-cols-2">
            {profile.achievements.map((a, i) => <Card key={i} title={a.title} meta={a.year} text={a.text} />)}
          </ul>
        </PageSection>
      )}

      {profile.skills.length > 0 && (
        <PageSection id="skills" title="Technical skills">
          <div className="space-y-6">
            {profile.skills.map((g, i) => (
              <div key={i}>
                <p className="mb-2 font-semibold">{g.title}</p>
                <Chips items={g.items} />
              </div>
            ))}
          </div>
        </PageSection>
      )}

      {cvConfig?.publicEnabled && <PageSection id="cv" title="Curriculum vitae">
        <p className="mb-4 max-w-xl text-muted">View my full CV or download the latest PDF.</p>
        <Button href="/cv" data-cta="about-cv">View and download CV</Button>
      </PageSection>}

      <CtaBand
        title={site.workTitle || "Want to work together?"}
        text={site.workIntro || "Tell me what you're working on and I'll suggest a next step."}
        cta={{ label: "Book Free Call", href: "/contact", id: "about-band" }}
      />
    </>
  );
}
