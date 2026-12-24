import { readProfitVisibility } from '@/lib/profit-suite';
import { FooterMarquee } from "./FooterMarquee";
import { CookiePreferencesButton } from "./CookieNotice";
import { NavigationLabel, SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import type { CSSProperties } from "react";
import { SocialBrandIcon } from "@/components/icons/SocialBrandIcon";
import { readSocialIcons } from "@/lib/social-icon-store";
import { socialLinks } from "@/lib/social-icon-policy";
import { getSettings } from "@/lib/settings";
import { getPage } from "@/lib/pages";
import { newsletterEnabled } from "@/lib/newsletter-store";
import { LeadForm } from "@/components/forms/LeadForm";
import { navLinks, site } from "@/data/site";
import { getHiddenPageSlugs } from "@/lib/page-visibility";
import { getMenuOrder, sortByMenuOrder } from "@/lib/menu-order";
import { publicDynamicPages } from "@/lib/dynamic-page-store";
import { pagePath,legalSlug } from "@/lib/dynamic-page-policy";

const DEFAULTS = {
  bg: "#1a1a1a",
  text: "#ffffff",
  accent: "#cc991d",
  glow: "#ad831a",
};

export async function Footer() {
  const [cfg, icons, profitPage, studioPages, hiddenPages, menuOrder] = await Promise.all([getSettings(), readSocialIcons(), getPage("profit-calculator"),publicDynamicPages().catch(()=>[]),getHiddenPageSlugs(),getMenuOrder()]);
  const quickLinks = sortByMenuOrder(navLinks.filter(l => !hiddenPages.has(l.href.slice(1))), menuOrder.footer);
  const studioLinks=sortByMenuOrder(studioPages.filter(p=>p.footer&&!legalSlug(p.slug)).map(p=>({...p,href:pagePath(p.slug)})), menuOrder.footer);
  const legacy = cfg as Record<string, string | undefined>;

  // Prefer the dedicated footer logo; fall back to the header logo.
  const logo = cfg.footerLogoImage || cfg.logoImage || "";
  const logoHeight = Math.min(80, Math.max(20, Number(cfg.footerLogoHeight) || 48));

  const bg = legacy.footerBgColor || DEFAULTS.bg;
  const text = legacy.footerTextColor || DEFAULTS.text;
  const accent = legacy.footerAccentColor || DEFAULTS.accent;
  const glow = legacy.footerGlowColor || DEFAULTS.glow;

  const socials = socialLinks(cfg, icons, "footer");

  return (
    <footer style={{ backgroundColor: bg, color: text, "--footer-accent": "#CC991D", "--footer-bg": bg } as CSSProperties} className="site-footer relative overflow-hidden" data-footer-release="08.6">
      <FooterMarquee accent={accent} />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-start gap-7 px-5 pb-8 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-8 md:px-8">
        {/* Column 1: Logo */}
        <div className="min-w-0">
          <Link href="/" className="inline-block max-w-full" aria-label={`${site.wordmark} — Home`}>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img decoding="async" loading="lazy" src={logo} alt={site.wordmark} style={{ height: logoHeight, width: "auto" }} className="block max-w-full object-contain object-left" />
            ) : (
              <span className="text-lg font-semibold">{site.wordmark}</span>
            )}
          </Link>
        </div>

        {/* Column 2: Quick Links */}
        <nav aria-label="Footer navigation" className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider opacity-60"><SiteText name="copy_global_footer_quick_links" /></p>
          <ul className="footer-quick-links flex flex-col gap-0 text-sm">
            {quickLinks.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="footer-nav-link opacity-90 transition hover:opacity-100">
                  <NavigationLabel href={p.href} fallback={p.label} />
                </Link>
              </li>
            ))}
            {readProfitVisibility(profitPage).publicBusinesses.length > 0 && <li><Link href="/profit-calculator" className="footer-nav-link opacity-90 transition hover:opacity-100">Profit Calculator</Link></li>}
            <li><Link href="/testimonials" className="footer-nav-link opacity-90 transition hover:opacity-100">Leave a testimonial</Link></li>
          </ul>
        </nav>

        {/* Column 3: Email and phone */}
        <div className="min-w-0 space-y-2">
          {cfg.email && (
            <div>
              <p className="mb-1 text-xs uppercase tracking-wider opacity-60"><SiteText name="copy_global_footer_email" /></p>
              <a href={`mailto:${cfg.email}`} className="block break-words text-sm hover:opacity-80">{cfg.email}</a>
            </div>
          )}
          {cfg.phone && (
            <div>
              <p className="mb-1 text-xs uppercase tracking-wider opacity-60"><SiteText name="copy_global_footer_phone" /></p>
              <a href={`tel:${cfg.phone}`} className="block break-words text-sm hover:opacity-80">{cfg.phone}</a>
            </div>
          )}
        </div>

        {/* Column 4: Email signup and social media */}
        <div className="min-w-0 space-y-5">
          {newsletterEnabled()?<div className="space-y-2"><p className="text-sm font-medium">{cfg.copy_global_footer_ready_to_transform_your_mindset || "Email updates"}</p><Link href="/newsletter" className="footer-nav-link inline-flex min-h-11 items-center rounded-lg border border-current px-4 py-2 text-sm font-semibold">{cfg.copy_global_footer_subscribe || "Subscribe"}</Link><p className="text-xs opacity-70">Confirm your email before receiving updates.</p></div>:<LeadForm
            source="footer"
            variant="footer"
            label={cfg.copy_global_footer_ready_to_transform_your_mindset}
            cta={cfg.copy_global_footer_subscribe}
            success={cfg.copy_global_footer_thanks_for_signing_up}
          />}
          <Link href="/newsletter" className="inline-block text-sm underline underline-offset-4">Newsletter preferences</Link>
          {socials.length > 0 && (
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider opacity-60"><SiteText name="copy_global_footer_follow_me" /></p>
              <ul className="flex flex-wrap gap-2">
                {socials.map(({ id, label, href, asset }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="site-footer-social flex h-11 w-11 items-center justify-center rounded-full transition hover:scale-110"
                      style={{ backgroundColor: "#CC991D", color: bg }}
                    >
                      <SocialBrandIcon id={id} asset={asset} size={16} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div
        className="footer-legal relative z-10 flex items-center justify-center px-5 pb-6 pt-3 text-center text-xs leading-relaxed opacity-90 md:px-8"
        style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
      >
        <p>{"© "}{new Date().getFullYear()}{" "}<SiteText name="copy_global_footer_abdullah_naveed_all_rights_reserved" />{" "}<Link href="/privacy" className="ml-2 underline underline-offset-2">Privacy Policy</Link><Link href="/terms" className="ml-2 underline underline-offset-2">Terms of Use</Link>{studioLinks.map(p=><Link key={p.slug} href={pagePath(p.slug)} className="ml-2 underline underline-offset-2">{p.title}</Link>)}<a href="/icon-credits.txt" className="ml-1 underline underline-offset-2 hover:opacity-100">Icon credits</a><CookiePreferencesButton /></p>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-40 opacity-40"
        style={{ background: `radial-gradient(ellipse at bottom, ${glow}, transparent 70%)` }}
      />
    </footer>
  );
}
