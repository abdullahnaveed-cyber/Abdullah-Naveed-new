import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import type { CSSProperties } from "react";
import { site } from "@/data/site";
import { getSettings } from "@/lib/settings";
import { HeroRoles } from "./HeroRoles";

// Same text rendered twice: back layer behind the portrait, front layer clipped to the right half.
function Name({ first, last, className = "" }: { first: string; last: string; className?: string }) {
  return (
    <span className={`block font-pixel font-bold uppercase leading-[0.9] tracking-normal ${className}`}>
      <span className="block md:inline">{first}</span>{" "}
      <span className="block md:inline">{last}</span>
    </span>
  );
}

const num = (v: string, fallback: number) => (v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : fallback);

export async function Hero() {
  const cfg = await getSettings();
  const roles = cfg.heroRoles.split("\n").map((r) => r.trim()).filter(Boolean);
  const hasPortrait = existsSync(join(process.cwd(), "public", "portrait.png"));
  const size = "text-[17vw] md:whitespace-nowrap md:text-[11.2vw]";

  const [first, ...rest] = (cfg.heroName || site.name).trim().split(/\s+/);
  const last = rest.join(" ") || first;

  // Photo controls from Site settings: size, and the point the photo is anchored to.
  const zoom = Math.min(200, Math.max(50, num(cfg.heroZoom, 100))) / 100;
  const x = Math.min(100, Math.max(0, num(cfg.heroPosX, 50)));
  const y = Math.min(100, Math.max(0, num(cfg.heroPosY, 100)));
  const photoStyle = { transform: `scale(${zoom})`, transformOrigin: `${x}% ${y}%`, objectPosition: `${x}% ${y}%` } as CSSProperties;

  return (
    <section className="grain relative isolate min-h-[100svh] overflow-hidden bg-[var(--hero-bg)]">
      {/* Layer 0: full name behind the portrait (this is the page H1) */}
      <h1 aria-label={`${first} ${last}`} className={`absolute inset-x-0 bottom-[36%] z-0 px-3 text-[#c9a227]/25 md:bottom-[34%] ${size}`}>
        <Name first={first} last={last} />
      </h1>

      {/* Layer 1: portrait */}
      <div className="absolute inset-x-0 bottom-0 top-14 z-10 mx-auto w-[min(100%,760px)] [mask-image:linear-gradient(to_bottom,#000_62%,transparent_100%)]">
        {cfg.heroImage ? (
          <img src={cfg.heroImage} fetchPriority="high" alt={site.portrait.alt} style={photoStyle} className="absolute inset-0 h-full w-full object-contain grayscale contrast-110" />
        ) : hasPortrait ? (
          <Image
            src={site.portrait.src}
            alt={site.portrait.alt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 760px"
            style={photoStyle}
            className="object-contain grayscale contrast-110"
          />
        ) : (
          <svg viewBox="0 0 400 520" role="img" aria-label="Portrait placeholder" className="absolute bottom-0 h-[85%] w-full text-ink/15">
            <circle cx="200" cy="170" r="95" fill="currentColor" />
            <path d="M30 520c0-120 80-190 170-190s170 70 170 190z" fill="currentColor" />
          </svg>
        )}
      </div>

      {/* Layer 2: right half of the name in front, semi-transparent and blended */}
      <div aria-hidden="true" className={`absolute inset-x-0 bottom-[36%] z-0 px-3 text-[#c9a227]/25 md:bottom-[34%] ${size}`}>
        <Name first={first} last={last} />
      </div>

      {/* Gradient: shaped like the reference. Strongest in the bottom-left corner, a second tone lower right,
          fading out about half way up. Colours come from the site theme (brand colour and its lighter tone). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[58%] bg-[radial-gradient(75%_85%_at_6%_100%,var(--glow-orange)_0%,color-mix(in_srgb,var(--glow-orange)_55%,transparent)_38%,transparent_78%),radial-gradient(60%_60%_at_90%_100%,var(--glow-pink)_0%,color-mix(in_srgb,var(--glow-pink)_50%,transparent)_40%,transparent_80%),radial-gradient(40%_45%_at_42%_100%,color-mix(in_srgb,var(--glow-orange)_70%,var(--glow-pink))_0%,transparent_75%)] opacity-90 blur-xl [mask-image:linear-gradient(to_top,#000_55%,transparent)]"
      />

      {/* Glass: frosted layer over the lowest part, so the name and photo melt into the glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[35] h-[34%] bg-white/5 backdrop-blur-md [mask-image:linear-gradient(to_top,#000_30%,transparent)]"
      />

      {/* Two small glass triangles, right side (desktop only) */}
      <svg aria-hidden="true" viewBox="0 0 90 90" className="pointer-events-none absolute right-[14%] top-[38%] z-20 hidden h-20 w-20 md:block">
        <path d="M8 62 L40 14 L72 62 Z" fill="rgba(255,255,255,0.45)" stroke="rgba(255,255,255,0.7)" />
        <path d="M34 80 L58 44 L82 80 Z" fill="rgba(255,255,255,0.3)" stroke="rgba(255,255,255,0.55)" />
      </svg>

      {/* Intro line, top-left */}
      <p className="absolute left-5 top-24 z-40 max-w-[15rem] text-left text-sm leading-snug text-ink/80 md:left-10 md:top-28 md:max-w-xs">
        <span className="block text-base italic text-ink">{(cfg.heroGreeting || "Hi, I’m {name}.").replaceAll("{name}", first)}</span>
        {cfg.valueStatement}
      </p>

      {/* Role lines, bottom-right (slightly bolder) */}
      <div className="absolute right-5 bottom-8 z-40 md:right-10 md:bottom-12 [&_*]:!font-semibold">
        <HeroRoles roles={roles} />
      </div>
    </section>
  );
}
