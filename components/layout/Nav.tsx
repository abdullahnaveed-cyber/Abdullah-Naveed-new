"use client";
import { NavigationLabel, SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navLinks, site } from "@/data/site";
import { cn } from "@/lib/utils";
import { Menu, X } from "@/components/icons/FilledIcons";

export function Nav({ logo, logoHeight = 36, extraLinks = [], links }: { logo?: string; logoHeight?: number; extraLinks?: {label:string;href:string}[]; links?: readonly {label:string;href:string}[] }) {
  const mainLinks = links ?? navLinks;
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLDetailsElement>(null);
  // Hide on scroll down, show again as soon as the visitor scrolls up.
  useEffect(() => {
    let ticking = false;
    let frame = 0;
    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;
      setScrolled(y > 24);
      if (y <= 80) setHidden(false);
      else if (delta > 24) setHidden(true);
      else if (delta < -8) setHidden(false);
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
    if(moreRef.current)moreRef.current.open=false;
  }, [pathname]);
  useEffect(()=>{const close=(e:PointerEvent)=>{if(moreRef.current&&!moreRef.current.contains(e.target as Node))moreRef.current.open=false;};const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&moreRef.current?.open){moreRef.current.open=false;moreRef.current.querySelector('summary')?.focus();}};window.addEventListener('pointerdown',close);window.addEventListener('keydown',key);return()=>{window.removeEventListener('pointerdown',close);window.removeEventListener('keydown',key);};},[]);

  // Close with the Escape key.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.querySelector<HTMLButtonElement>("[data-ui-menu-toggle]")?.focus();
      }
    };
    const outside = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", outside);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", outside); };
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const close = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  if (pathname.startsWith("/admin")) return null;

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const item = (href: string) =>
    cn(
      "flex min-h-11 items-center whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200",
      isActive(href)
        ? "bg-brand text-[#1a1d21] shadow-[0_6px_18px_-10px_rgba(122,92,15,0.65)]"
        : "text-ink/80 hover:bg-brand/15 hover:text-brand-dark",
    );

  return (
    <header
      data-ui-public-header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-transform duration-200 ease-[cubic-bezier(.22,1,.36,1)] focus-within:translate-y-0",
        hidden && !open ? "-translate-y-full" : "translate-y-0",
      )}
    >
      <nav ref={navRef} aria-label="Main" className="mx-auto max-w-7xl px-3 sm:px-5 md:px-8">
        <div data-ui-nav-row data-scrolled={scrolled} className="flex min-h-16 items-center justify-between gap-2 px-3 py-1.5 sm:gap-4 sm:px-4 xl:grid xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <Link href="/" className="flex min-w-0 flex-1 items-center self-center text-base font-semibold tracking-tight xl:w-full xl:max-w-[240px] xl:justify-self-start">
            {logo ? <img loading="eager" src={logo} alt={site.wordmark} fetchPriority="high" decoding="async" style={{ height: logoHeight, width: "auto" }} className="block max-h-14 min-h-10 max-w-full object-contain object-left" /> : <span className="truncate">{site.wordmark}</span>}
          </Link>

          {/* One glass surface surrounds logo, links and booking CTA. */}
          <ul className="hidden items-center justify-center gap-2 xl:flex xl:justify-self-center">
            {mainLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={item(l.href)}>
                  <NavigationLabel href={l.href} fallback={l.label} />
                </Link>
              </li>
            ))}
            {extraLinks.length>0&&<li><details ref={moreRef} className="relative"><summary className="flex min-h-11 cursor-pointer list-none items-center whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-ink/80 hover:bg-brand/15 hover:text-brand-dark">More ▾</summary><ul className="absolute right-0 top-full z-50 mt-2 max-h-[60vh] w-64 overflow-y-auto rounded-xl border border-black/10 bg-white p-2 text-neutral-900 shadow-lg">{extraLinks.map(l=><li key={l.href}><Link href={l.href} className="block break-words rounded-lg px-3 py-2 text-sm hover:bg-neutral-100" onClick={()=>{if(moreRef.current)moreRef.current.open=false;}} aria-current={isActive(l.href)?'page':undefined}>{l.label}</Link></li>)}</ul></details></li>}
          </ul>

          <div data-ui-nav-actions className="flex shrink-0 items-center justify-end gap-2 xl:justify-self-end">
            <Link href={site.bookCall.href} data-cta="nav-book-call" className="public-book-call hidden xl:inline-flex">
              <SiteText name="copy_global_nav_book" />
            </Link>

            {/* Mobile: hamburger button */}
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              data-ui-menu-toggle
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-white/60 xl:hidden"
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile: dropdown panel */}
        <ul
            id="mobile-menu"
            data-open={open}
            inert={!open}
            aria-hidden={!open}
            className="public-mobile-menu flex flex-col gap-1 overflow-y-auto rounded-3xl xl:hidden"
          >
            {mainLinks.map((l) => (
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
            {extraLinks.map(l=><li key={l.href}><Link href={l.href} className={cn(item(l.href),"py-3 text-base whitespace-normal")} aria-current={isActive(l.href)?'page':undefined} onClick={()=>setOpen(false)}>{l.label}</Link></li>)}
            <li className="mt-2 border-t border-black/10 pt-3">
              <Link href={site.bookCall.href} data-cta="nav-book-call" onClick={() => setOpen(false)} className="public-book-call flex w-full">
                <SiteText name="copy_global_nav_book" />
              </Link>
            </li>
          </ul>
      </nav>
    </header>
  );
}
