import type { CSSProperties } from "react";
import { site } from "@/data/site";
import { getSettings } from "@/lib/settings";
import { HeroRoles } from "./HeroRoles";

const num = (v: string, fallback: number) => (v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : fallback);

export async function Hero() {
  const cfg = await getSettings();
  const roles = cfg.heroRoles.split("\n").map((r) => r.trim()).filter(Boolean);
  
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
    <section className="public-hero grain relative isolate overflow-hidden bg-[var(--hero-bg)]">
      {/* Gold gradient along the bottom, behind everything. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[46%] bg-[radial-gradient(75%_90%_at_8%_100%,var(--glow-orange)_0%,color-mix(in_srgb,var(--glow-orange)_55%,transparent)_42%,transparent_80%),radial-gradient(60%_70%_at_92%_100%,var(--glow-pink)_0%,color-mix(in_srgb,var(--glow-pink)_50%,transparent)_45%,transparent_82%)] opacity-90 blur-xl [mask-image:linear-gradient(to_top,#000_55%,transparent)]" />

      <div className="relative z-10 pt-28 md:pt-36">
        <div className="public-hero-heading mx-auto w-full max-w-7xl px-5 sm:px-8">
          <p className="public-hero-greeting font-pixel font-bold leading-none tracking-normal text-ink">{greeting}</p>
        </div>

        {/* Name: full, centred, spanning the full page width on one line.
            The portrait sits below this band, so no letter crosses the face. */}
        <h1 aria-label={`${first} ${last} — Brand Strategy and AI Marketing Consultant, Karachi`} className="hero-match-name mt-2 whitespace-nowrap px-2 text-center font-pixel font-bold uppercase leading-[0.95] tracking-normal text-[#a87e14]">
          {first} {last}
        </h1>

        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch lg:gap-x-8">
          <div className="order-2 min-w-0 lg:order-1 lg:self-center lg:pb-16">
            <p className="public-hero-intro public-hero-description mt-6 max-w-xl text-left text-base leading-relaxed text-ink/85 md:text-lg lg:mt-0">{cfg.valueStatement}</p>
            <div className="public-hero-ctas mt-6 flex flex-wrap gap-3">
              <a href="/contact#book" data-cta="hero-request-call" className="inline-flex min-h-12 items-center whitespace-nowrap rounded-full bg-brand px-7 py-3.5 text-base font-semibold text-ink shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-dark hover:text-white hover:shadow-lg">Book a free call</a>
              <a href="/training" data-cta="hero-explore-courses" className="inline-flex min-h-12 items-center whitespace-nowrap rounded-full border border-ink/25 bg-[#faf9f7] px-7 py-3.5 text-base font-semibold text-ink transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white hover:shadow-lg">Explore courses</a>
            </div>
          </div>

          {/* Portrait below the name band, centred, edges feathered into
              the background so no white/light photo box is visible. */}
          <div className="public-hero-portrait relative order-1 mx-auto mt-2 h-[24rem] w-full max-w-md self-end sm:h-[28rem] lg:order-2 lg:mt-0 lg:h-[34rem] lg:w-[30rem] lg:max-w-none">
            {cfg.heroImage ? (
              <img src={cfg.heroImage} fetchPriority="high" alt={cfg.heroImageAlt || `Portrait of ${cfg.heroName || site.name}`} style={photoStyle} className="hero-match-photo absolute inset-0 h-full w-full object-contain object-bottom grayscale contrast-110 mix-blend-multiply" />
            ) : (
              <svg viewBox="0 0 400 520" role="img" aria-label="Portrait placeholder" className="absolute bottom-0 h-[85%] w-full text-ink/15">
                <circle cx="200" cy="170" r="95" fill="currentColor" />
                <path d="M30 520c0-120 80-190 170-190s170 70 170 190z" fill="currentColor" />
              </svg>
            )}
          </div>

          {/* Roles: right-bottom, pushed to the right gutter edge. */}
          <div className="public-hero-roles relative z-10 order-3 mt-8 justify-self-end pb-12 lg:mt-0 lg:self-end lg:pb-14 [&_*]:!font-semibold">
            <HeroRoles roles={roles} />
          </div>
        </div>
      </div>
    </section>
  );
}
