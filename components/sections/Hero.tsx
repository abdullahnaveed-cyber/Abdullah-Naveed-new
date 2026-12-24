import type { CSSProperties } from "react";
import { site } from "@/data/site";
import { getSettings } from "@/lib/settings";
import { HeroRoles } from "./HeroRoles";

// Clean premium name treatment: full name always fits, never cropped.
function Name({ first, last, className = "" }: { first: string; last: string; className?: string }) {
  return (
    <span className={`block font-semibold uppercase leading-[0.98] tracking-[-0.035em] ${className}`}>
      <span className="block">{first}</span><span className="block text-[#a87e14]">{last}</span>
    </span>
  );
}

const num = (v: string, fallback: number) => (v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : fallback);

export async function Hero() {
  const cfg = await getSettings();
  const roles = cfg.heroRoles.split("\n").map((r) => r.trim()).filter(Boolean);
  const size = "text-[clamp(2.9rem,13vw,4.6rem)] md:text-[clamp(4.5rem,7.2vw,7rem)]";

  const [first, ...rest] = (cfg.heroName || site.name).trim().split(/\s+/);
  const last = rest.join(" ") || first;
  // The saved greeting may contain a name placeholder or the old literal name.
  // The name already has its own H1; do not repeat it in the smaller greeting.
  const savedGreeting = (cfg.heroGreeting || "Hi, I’m {name}.").trim();
  const nameSuffixes = ["{name}", `${first} ${last}`, first];
  let greeting = savedGreeting;
  for (const suffix of nameSuffixes) {
    const withoutPunctuation = greeting.replace(/[.!?,]+$/, "").trimEnd();
    if (withoutPunctuation.toLowerCase().endsWith(` ${suffix.toLowerCase()}`)) {
      greeting = withoutPunctuation.slice(0, -suffix.length).trimEnd();
      break;
    }
  }
  greeting = greeting.replaceAll("{name}", first).trim() || "Hi, I’m";

  // Photo controls from Site settings: size, and the point the photo is anchored to.
  const zoom = Math.min(200, Math.max(50, num(cfg.heroZoom, 100))) / 100;
  const x = Math.min(100, Math.max(0, num(cfg.heroPosX, 50)));
  const y = Math.min(100, Math.max(0, num(cfg.heroPosY, 100)));
  const photoStyle = { transform: `scale(${zoom})`, transformOrigin: `${x}% ${y}%`, objectPosition: `${x}% ${y}%` } as CSSProperties;

  return (
    <section className="public-hero relative isolate overflow-hidden bg-[var(--hero-bg)]">
      {/* Intro, name and description share the same vertical flow. The portrait
          still overlays the name, while greeting and copy stay readable above it. */}
      <div className="public-hero-heading relative z-20 mx-auto grid w-full max-w-7xl gap-8 px-5 pb-14 pt-28 md:grid-cols-[minmax(0,1.05fr)_minmax(320px,.95fr)] md:items-center md:px-8 md:pb-20 md:pt-36">
        <div className="min-w-0">
        <p className="public-hero-greeting relative z-40 text-xl font-semibold tracking-tight text-ink md:text-2xl">
          {greeting}
        </p>
        <h1 aria-label={`${first} ${last} — Brand Strategy and AI Marketing Consultant, Karachi`} className={`relative z-0 mt-3 text-ink ${size}`}>
          <Name first={first} last={last} />
        </h1>
        <p className="public-hero-intro public-hero-description relative z-40 mt-5 max-w-xl text-left text-base leading-relaxed text-ink/80 md:text-lg">
          {cfg.valueStatement}
        </p>
        <div className="public-hero-ctas relative z-40 mt-7 flex flex-wrap gap-3">
          <a href="/contact#book" data-cta="hero-request-call" className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:bg-brand-dark hover:text-white">Book a free call</a>
          <a href="/training" data-cta="hero-explore-courses" className="inline-flex min-h-11 items-center rounded-full border border-ink/25 bg-[#f5f4f2]/70 px-5 py-2.5 text-sm font-semibold text-ink backdrop-blur transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white hover:shadow-lg">Explore courses</a>
        </div>
        </div>
        {/* Portrait: contained card, no white shapes or cropped overlay. */}
        <div className="public-hero-portrait relative z-10 mx-auto aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-[2rem] bg-[#e9e2d2] shadow-[0_24px_60px_-32px_rgba(53,52,52,.45)]">
        {cfg.heroImage ? (
          <img loading="eager" src={cfg.heroImage} fetchPriority="high" alt={cfg.heroImageAlt || `Portrait of ${cfg.heroName || site.name}`} style={photoStyle} className="absolute inset-0 h-full w-full object-cover object-top grayscale contrast-110" />
        ) : (
          <svg viewBox="0 0 400 520" role="img" aria-label="Portrait placeholder" className="absolute bottom-0 h-[85%] w-full text-ink/15">
            <circle cx="200" cy="170" r="95" fill="currentColor" />
            <path d="M30 520c0-120 80-190 170-190s170 70 170 190z" fill="currentColor" />
          </svg>
        )}
      </div>



      {/* Roles stay bottom-right; flow spacing prevents collisions with longer copy. */}
      <div className="public-hero-roles public-hero-role-flow relative z-40 md:col-span-2 [&_*]:!font-semibold">
          <HeroRoles roles={roles} />
        </div>
      </div>
    </section>
  );
}
