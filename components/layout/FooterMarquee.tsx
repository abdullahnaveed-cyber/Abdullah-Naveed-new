"use client";

import { useState } from "react";
import { useSiteCopy } from "@/components/edit/SiteText";

export function FooterMarquee({ accent }: { accent: string }) {
  const { copy_global_footer_contact_me: label } = useSiteCopy();
  const [paused, setPaused] = useState(false);
  if (!label.trim()) return null;
  return (
    <div className="footer-marquee-region relative py-6">
      <span className="sr-only">{label}</span>
      <div className="footer-marquee-window overflow-hidden" aria-hidden="true">
        <div className="footer-marquee flex w-max whitespace-nowrap text-6xl font-semibold tracking-tight md:text-8xl" data-paused={paused}>
          {[0, 1, 2, 3].map((k) => (
            <span key={k} className="footer-marquee-item flex shrink-0 items-center gap-12 pr-12">
              {label}<span style={{ color: accent }}>•</span>
            </span>
          ))}
        </div>
      </div>
      <div className="footer-marquee-static px-5 text-4xl font-semibold tracking-tight md:text-6xl" aria-hidden="true">{label}</div>
      <div className="footer-marquee-controls mx-auto flex max-w-7xl justify-end px-5 md:px-8">
        <button type="button" onClick={() => setPaused(value => !value)} className="footer-marquee-control inline-flex items-center gap-2 rounded-full px-3 text-xs font-medium" aria-label={paused ? "Resume footer animation" : "Pause footer animation"}>
          <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>{paused ? "Resume" : "Pause"}
        </button>
      </div>
    </div>
  );
}
