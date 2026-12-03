"use client";
import { NavigationLabel, SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navLinks, site } from "@/data/site";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Menu, X } from "@/components/icons/FilledIcons";
import { SearchShortcut } from "@/components/search/SearchShortcut";

export function Nav({ logo, logoHeight = 36 }: { logo?: string; logoHeight?: number }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const pathname = usePathname();

  // Hide on scroll down, show again as soon as the visitor scrolls up.
  useEffect(() => {
    let ticking = false;
    let frame = 0;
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
      if (!ticking) { ticking = true; frame = requestAnimationFrame(update); }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  // Close the mobile menu whenever the page changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close with the Escape key.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.querySelector<HTMLButtonElement>("[data-ui-menu-toggle]")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const close = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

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
        : "text-ink/80 hover:bg-brand/15 hover:text-brand-dark",
    );

  return (
    <header
      data-ui-public-header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-out focus-within:translate-y-0",
        hidden && !open ? "-translate-y-full" : "translate-y-0",
      )}
    >
      <nav aria-label="Main" className="mx-auto max-w-7xl px-3 sm:px-5 md:px-8">
        <div data-ui-nav-row className="flex min-h-16 items-center justify-between gap-2 py-2 sm:gap-4 xl:grid xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <Link href="/" className="flex min-w-0 flex-1 items-center self-center text-base font-semibold tracking-tight xl:w-full xl:max-w-[240px] xl:justify-self-start">
            {logo ? <img src={logo} alt={site.wordmark} style={{ height: logoHeight, width: "auto" }} className="block max-h-12 max-w-full object-contain object-left md:max-h-16 xl:max-h-20" /> : <span className="truncate">{site.wordmark}</span>}
          </Link>

          {/* Desktop: rounded glass pill with the links */}
          <ul className={cn("hidden items-center justify-center gap-1 p-1 xl:flex xl:justify-self-center", glass)}>
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={item(l.href)}>
                  <NavigationLabel href={l.href} fallback={l.label} />
                </Link>
              </li>
            ))}
          </ul>

          <div data-ui-nav-actions className="flex shrink-0 items-center justify-end gap-2 xl:justify-self-end">
            <SearchShortcut />
            <Button href={site.bookCall.href} data-cta="nav-book-call" className="h-10 shrink-0 whitespace-nowrap px-3 py-2 text-xs sm:px-4 sm:text-sm">
              <SiteText name="copy_global_nav_book" />
            </Button>

            {/* Mobile: hamburger button */}
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              data-ui-menu-toggle
              aria-controls={open ? "mobile-menu" : undefined}
              onClick={() => setOpen((v) => !v)}
              className={cn("flex h-10 w-10 shrink-0 items-center justify-center text-ink xl:hidden", glass)}
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile: dropdown panel */}
        {open && (
          <ul
            id="mobile-menu"
            className="mb-2 flex max-h-[calc(100dvh-6rem)] flex-col gap-1 overflow-y-auto rounded-3xl border border-white/50 bg-white/90 p-2 shadow-[0_8px_30px_-18px_rgba(15,17,21,0.3)] backdrop-blur-xl xl:hidden"
          >
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(item(l.href), "py-3 text-base")}
                >
                  <NavigationLabel href={l.href} fallback={l.label} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
