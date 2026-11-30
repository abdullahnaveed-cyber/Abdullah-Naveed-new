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
import { photoSrc } from "@/lib/photo";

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
  const [cfg, site, page, roles, profile] = await Promise.all([
    getSettings(), getSiteContent(), getPage("about"), getRoles(), getProfile(),
  ]);
  if (page?.visible === false) notFound();

  const intro = [site.aboutLead, site.aboutRest].filter(Boolean).join(" ") || FALLBACK_INTRO;
  const storyParagraphs = (site.storyText ?? "").split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const storyImage = photoSrc(site.storyImage);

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
