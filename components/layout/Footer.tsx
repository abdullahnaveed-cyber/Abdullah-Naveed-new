import Link from "next/link";
import { FaInstagram, FaLinkedinIn, FaWhatsapp, FaYoutube, FaFacebookF } from "react-icons/fa";
import { getSettings } from "@/lib/settings";
import { ArrowRight } from "lucide-react";

const DEFAULTS = {
  bg: "#1a1a1a",
  text: "#ffffff",
  accent: "#cc991d",
  glow: "#ad831a",
};

const pages = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Training", href: "/training" },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export async function Footer() {
  const cfg = (await getSettings()) as Record<string, string | undefined>;

  // Logo settings field se aata hai. Field ka naam settings mein jo bhi ho, wahi yahan likhein.
  const logo = cfg.logoUrl || cfg.logo || "";

  const bg = cfg.footerBgColor || DEFAULTS.bg;
  const text = cfg.footerTextColor || DEFAULTS.text;
  const accent = cfg.footerAccentColor || DEFAULTS.accent;
  const glow = cfg.footerGlowColor || DEFAULTS.glow;

  const socials = [
    { label: "YouTube", href: cfg.youtube, Icon: FaYoutube },
    { label: "WhatsApp", href: cfg.whatsapp, Icon: FaWhatsapp },
    { label: "Facebook", href: cfg.facebook, Icon: FaFacebookF },
    { label: "Instagram", href: cfg.instagram, Icon: FaInstagram },
    { label: "LinkedIn", href: cfg.linkedin, Icon: FaLinkedinIn },
  ].filter((s) => s.href);

  return (
    <footer style={{ backgroundColor: bg, color: text }} className="relative overflow-hidden">
      <div className="overflow-hidden py-6">
        <div className="footer-marquee flex w-max whitespace-nowrap text-6xl font-semibold tracking-tight md:text-8xl">
          {[0, 1].map((k) => (
            <span key={k} className="flex items-center gap-12 pr-12">
              Contact Me
              <span style={{ color: accent }}>•</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 pb-10 sm:grid-cols-2 md:grid-cols-4 md:px-8">
        {/* Column 1: Logo + Quick Links */}
        <div className="space-y-8">
          {logo ? (
            // Data URL ya https link ke liye plain img use hota hai
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="Abdullah Naveed" className="h-12 w-auto object-contain" />
          ) : (
            <span className="text-lg font-semibold">Abdullah Naveed</span>
          )}

          <nav aria-label="Footer navigation">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider opacity-60">Quick Links</p>
            <ul className="flex flex-col gap-2 text-sm">
              {pages.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="opacity-80 transition hover:opacity-100">
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Column 2: Email + Phone */}
        <div className="space-y-6">
          {cfg.email && (
            <div>
              <p className="text-xs uppercase tracking-wider opacity-60">Email</p>
              <a href={`mailto:${cfg.email}`} className="text-sm hover:opacity-80">{cfg.email}</a>
            </div>
          )}
          {cfg.phone && (
            <div>
              <p className="text-xs uppercase tracking-wider opacity-60">Phone</p>
              <a href={`tel:${cfg.phone}`} className="text-sm hover:opacity-80">{cfg.phone}</a>
            </div>
          )}
        </div>

        {/* Column 3: Social media */}
        {socials.length > 0 && (
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider opacity-60">Follow Me</p>
            <ul className="flex flex-wrap gap-2">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-8 w-8 items-center justify-center rounded-full transition hover:scale-110 hover:opacity-90"
                    style={{ backgroundColor: glow, color: bg }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Column 4: Newsletter */}
        <form action="/api/contact" method="post">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider opacity-60">
            Ready to Transform Your Mindset?
          </p>
          <div className="flex h-14 items-center rounded-full border border-white/10 bg-white/5 pl-5 pr-2">
            <input
              type="email"
              name="email"
              required
              placeholder="Enter your email"
              className="h-full w-full bg-transparent text-sm placeholder:opacity-50 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Subscribe"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-black transition hover:scale-105"
              style={{ backgroundColor: glow }}
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>

      <div
        className="flex items-center justify-center px-5 pb-24 pt-4 text-xs opacity-80 md:px-8"
        style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
      >
        <p>© {new Date().getFullYear()} Abdullah Naveed. All rights reserved.</p>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 opacity-40"
        style={{ background: `radial-gradient(ellipse at bottom, ${glow}, transparent 70%)` }}
      />
    </footer>
  );
}
