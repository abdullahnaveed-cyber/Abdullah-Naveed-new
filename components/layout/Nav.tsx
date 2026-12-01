"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navLinks, site } from "@/data/site";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Nav({ logo, logoHeight = 36 }: { logo?: string; logoHeight?: number }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const pathname = usePathname();

  // Hide on scroll down, show again as soon as the visitor scrolls up.
  useEffect(() => {
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;
      setScrolled(y > 24);
      if (y <= 80) setHidden(false);
      else if (delta > 6) setHidden(true);
      else if (delta < -6) setHidden(false);
      if (Math.abs(delta) > 6 || y <= 80) lastY.current = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu whenever the page changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close with the Escape key.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname.startsWith("/admin")) return null;

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  // Glass pill behind the menu links only (not the whole bar).
  const glass = cn(
    "rounded-full border border-white/50 backdrop-blur-xl backdrop-saturate-150 shadow-[0_8px_30px_-18px_rgba(15,17,21,0.3)] transition-colors duration-300",
    scrolled ? "bg-white/60" : "bg-white/35",
  );
  const item = (href: string) =>
    cn(
      "block whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200",
      isActive(href)
        ? "bg-ink text-white"
        : "text-ink/80 hover:bg-[#C9A227]/15 hover:text-[#B8860B]",
    );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-out focus-within:translate-y-0",
        hidden && !open ? "-translate-y-full" : "translate-y-0",
      )}
    >
      <nav aria-label="Main" className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="relative top-5 shrink-0 text-base font-semibold tracking-tight">
            {logo ? <img src={logo} alt={site.wordmark} style={{ height: logoHeight, width: "auto" }} className="max-w-[240px] object-contain" /> : site.wordmark}
          </Link>

          {/* Desktop: rounded glass pill with the links */}
          <ul className={cn("hidden items-center gap-1 p-1 xl:flex", glass)}>
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={item(l.href)}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-2">
            <Button href={site.bookCall.href} data-cta="nav-book-call" className="shrink-0 px-4 py-2">
              {site.bookCall.label}
            </Button>

            {/* Mobile: hamburger button */}
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className={cn("flex h-10 w-10 items-center justify-center text-ink xl:hidden", glass)}
            >
              {open ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile: dropdown panel */}
        {open && (
          <ul
            id="mobile-menu"
            className="mb-2 flex flex-col gap-1 rounded-3xl border border-white/50 bg-white/90 p-2 shadow-[0_8px_30px_-18px_rgba(15,17,21,0.3)] backdrop-blur-xl xl:hidden"
          >
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(item(l.href), "py-3 text-base")}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}