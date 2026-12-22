"use client";

import { useSiteCopy } from "@/components/edit/SiteText";

export function FooterMarquee({ accent }: { accent: string }) {
  const { copy_global_footer_contact_me: label } = useSiteCopy();
  if (!label.trim()) return null;
  return (
    <div className="footer-marquee-region relative py-6">
      <span className="sr-only">{label}</span>
      <div className="footer-marquee-window overflow-hidden" aria-hidden="true">
        <div className="footer-marquee flex w-max whitespace-nowrap text-6xl leading-[1.12] font-semibold tracking-tight md:text-8xl">
          {[0, 1, 2, 3].map((k) => (
            <span key={k} className="footer-marquee-item flex shrink-0 items-center gap-12 pr-12">
              {label}<span style={{ color: accent }}>•</span>
            </span>
          ))}
        </div>
      </div>
      <div className="footer-marquee-static px-5 text-4xl font-semibold tracking-tight md:text-6xl" aria-hidden="true">{label}</div>
    </div>
  );
}
