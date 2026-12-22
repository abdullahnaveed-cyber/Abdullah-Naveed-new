"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Inbox, FileText, GraduationCap, Briefcase, Quote, HelpCircle, Wrench, CalendarDays, LayoutTemplate, Settings, LogOut, Menu, X, Plug, Paintbrush, UserRound, Award, Trophy, Target, Code2, Download, BookOpen, Lightbulb, Search, ExternalLink, ChevronDown, Sparkles } from "@/components/icons/FilledIcons";
import styles from "./admin-shell.module.css";

const groups = [
  { title: "", items: [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Automation studio", href: "/admin/automation", icon: Wrench },
    { label: "Leads", href: "/admin/leads", icon: Inbox },
    { label: "Appointments", href: "/admin/appointments", icon: CalendarDays },
    { label: "Business reports", href: "/admin/reports", icon: LayoutDashboard },
    { label: "Profit calculator", href: "/admin/profit-calculator", icon: Wrench },
    { label: "Newsletter", href: "/admin/marketing", icon: Inbox },
    { label: "Books & readers", href: "/admin/books", icon: BookOpen },
    { label: "Free resources", href: "/admin/resources", icon: Download },
    { label: "AI Assistant", href: "/admin/ai-assistant", icon: Sparkles },
  ] },
  { title: "Professional profile", items: [
    { label: "Work experience", href: "/admin/content/roles", icon: UserRound },
    { label: "Education", href: "/admin/content/education", icon: BookOpen },
    { label: "Certifications", href: "/admin/content/certifications", icon: Award },
    { label: "Achievements", href: "/admin/content/achievements", icon: Trophy },
    { label: "Areas of expertise", href: "/admin/content/expertise", icon: Target },
    { label: "Technical skills", href: "/admin/content/skills", icon: Code2 },
    { label: "CV Manager", href: "/admin/cv", icon: Download },
    { label: "Legacy CV link", href: "/admin/content/cv", icon: Download },
  ] },
  { title: "Content management", items: [
    { label: "Pages", href: "/admin/pages", icon: LayoutTemplate },
    { label: "Content recovery", href: "/admin/recovery", icon: FileText },
    { label: "Media library", href: "/admin/media", icon: Briefcase },
    { label: "Blog posts", href: "/admin/content/posts", icon: FileText },
    { label: "Scheduled publishing", href: "/admin/publishing", icon: CalendarDays },
    { label: "Staff draft review", href: "/admin/staff-review", icon: FileText },
    { label: "Courses", href: "/admin/content/courses", icon: GraduationCap },
    { label: "Student portfolio", href: "/admin/student-portfolio", icon: Briefcase },
    { label: "Professional affiliations", href: "/admin/content/affiliations", icon: Briefcase },
    { label: "Selected work", href: "/admin/content/work", icon: Briefcase },
    { label: "Problem cards", href: "/admin/content/problems", icon: Lightbulb },
    { label: "Testimonials", href: "/admin/content/testimonials", icon: Quote },
    { label: "Testimonial approvals", href: "/admin/testimonial-submissions", icon: Inbox },
    { label: "FAQs", href: "/admin/content/faqs", icon: HelpCircle },
    { label: "Services", href: "/admin/content/services", icon: Wrench },
    { label: "Activities", href: "/admin/content/activities", icon: CalendarDays },
    { label: "Activity gallery", href: "/admin/content/activityPhotos", icon: Briefcase },
    { label: "Batches", href: "/admin/content/batches", icon: CalendarDays },
  ] },
  { title: "Website & settings", items: [
    { label: "Visual editor", href: "/admin/editor", icon: Paintbrush },
    { label: "Search & AI optimization", href: "/admin/seo/optimization", icon: Search },
    { label: "Search engine listings", href: "/admin/seo", icon: Search },
    { label: "URL redirects", href: "/admin/seo/redirects", icon: ExternalLink },
    { label: "Home page layout", href: "/admin/home", icon: LayoutTemplate },
    { label: "Site settings", href: "/admin/settings", icon: Settings },
    { label: "Icon Studio", href: "/admin/settings/icons", icon: Paintbrush },
    { label: "Integrations", href: "/admin/integrations", icon: Plug },
    { label: "Security & recovery", href: "/admin/security", icon: Settings },
  ] },
];

const allItems = groups.flatMap(group => group.items.map(item => ({ ...item, group: group.title || "Workspace" })));

export function AdminShell({ children, email, signOut }: { children: ReactNode; email: string; signOut: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const searchRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const searchBox = useRef<HTMLDivElement>(null);
  const isActive = (href: string) => pathname === href || (href !== "/admin" && pathname.startsWith(href + "/")) || (href === "/admin/pages" && pathname.startsWith("/admin/content/pages"));
  const active = allItems.filter(it => isActive(it.href)).sort((a,b) => b.href.length - a.href.length)[0];
  const results = allItems.filter(it => `${it.label} ${it.group}`.toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(() => { setOpen(false); setSearchOpen(false); setQuery(""); setCollapsed(prev => { const next = {...prev}; for (const group of groups) if(group.items.some(it => pathname === it.href || (it.href !== "/admin" && pathname.startsWith(it.href + "/")))) delete next[group.title]; return next; }); }, [pathname]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !open) { e.preventDefault(); searchRef.current?.focus(); setSearchOpen(true); }
      if (e.key === "Escape") { setSearchOpen(false); searchRef.current?.blur(); if (open) { setOpen(false); requestAnimationFrame(() => menuRef.current?.focus()); } }
      if (open && e.key === "Tab" && drawerRef.current && !window.matchMedia("(min-width: 768px)").matches) {
        const focusable = Array.from(drawerRef.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])")).filter(el => el.getClientRects().length);
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    }
    function outside(e: PointerEvent) { if (!searchBox.current?.contains(e.target as Node)) setSearchOpen(false); }
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", outside);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); };
  }, [open]);
  useEffect(() => { if (open) drawerRef.current?.querySelector<HTMLButtonElement>("button")?.focus(); }, [open]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const close = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = before; };
  }, [open]);
  return <div data-ui-admin className={styles.shell}>
    <div className={styles.body}>
      <button type="button" tabIndex={-1} aria-hidden="true" aria-label="Close navigation" onClick={() => { setOpen(false); requestAnimationFrame(() => menuRef.current?.focus()); }} className={`${styles.scrim} ${open ? styles.scrimOpen : ""}`}/>
      <aside ref={drawerRef} id="admin-navigation" className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}>
        <div className={styles.brandRow}>
          <Link href="/admin" className={styles.brand} onClick={() => setOpen(false)}><span className={styles.mark}>A</span><span><span className="block text-sm font-semibold">Abdullah Naveed</span><span className="block text-xs text-[#a7a9b0]">Admin workspace</span></span></Link>
          <button type="button" onClick={() => { setOpen(false); requestAnimationFrame(() => menuRef.current?.focus()); }} aria-label="Close navigation" className="rounded-lg p-2 text-white md:hidden"><X size={18}/></button>
        </div>
        <nav aria-label="Admin navigation" className="flex-1 space-y-4">
          {groups.map((g, gi) => { const expanded = !g.title || !(collapsed[g.title] ?? (!g.items.some(it => isActive(it.href)) && (g.title === "Professional profile" || g.title === "Website & settings"))); return <div key={gi}>
            {g.title && <button type="button" onClick={() => setCollapsed(prev => ({...prev, [g.title]: expanded}))} aria-expanded={expanded} aria-controls={`admin-group-${gi}`} className={styles.groupButton}><span>{g.title}</span><ChevronDown size={11} className={expanded ? "transition-transform duration-200" : "-rotate-90 transition-transform duration-200"}/></button>}
            <ul id={`admin-group-${gi}`} hidden={!expanded} className="space-y-0.5">{g.items.map(it => { const selected=active?.href === it.href; return <li key={it.href}><Link href={it.href} onClick={() => setOpen(false)} aria-current={selected ? "page" : undefined} className={`${styles.navLink} ${selected ? styles.active : ""}`}><it.icon size={15} aria-hidden="true" className="shrink-0"/><span>{it.label}</span></Link></li>; })}</ul>
          </div>; })}
        </nav>
        <div className={styles.sidebarFoot}>Website management</div>
      </aside>
      <div data-ui-admin-content className={`min-w-0 flex-1 ${styles.workspace}`} inert={open}>
    <header className={styles.topbar}>
      <div className="flex min-w-0 items-center gap-3">
        <button ref={menuRef} type="button" onClick={() => { setSearchOpen(false); setOpen(true); }} aria-label="Open navigation" aria-expanded={open} aria-controls="admin-navigation" className="rounded-lg p-2 text-[#24262c] md:hidden"><Menu size={18}/></button>
        <span className="hidden truncate text-sm font-semibold text-[#25262c] md:block">{active?.label || "Administration"}</span>
      </div>
      <div ref={searchBox} className={styles.searchBox}>
        <Search size={15} aria-hidden="true" className="shrink-0 text-[#686b73]"/>
        <input ref={searchRef} aria-label="Search admin modules" aria-expanded={searchOpen} aria-controls={searchOpen ? "admin-search-results" : undefined} value={query} onFocus={() => setSearchOpen(true)} onChange={e => { setQuery(e.target.value); setSearchOpen(true); }} onKeyDown={e => { if (e.key === "ArrowDown") { e.preventDefault(); document.getElementById("admin-search-results")?.querySelector<HTMLElement>("a")?.focus(); } }} placeholder="Search admin…" className="min-w-0 flex-1 bg-transparent text-sm text-[#25262c] outline-none placeholder:text-[#686b73]"/>
        <kbd className="hidden rounded border border-[#d9dadd] px-1.5 py-0.5 text-[10px] text-[#686b73] lg:inline">Ctrl K</kbd>
        {searchOpen && <div id="admin-search-results" className={styles.searchResults}>
          <p className="px-3 py-2 text-xs font-semibold text-[#616161]">{query.trim() ? "Matching modules" : "Jump to a module"}</p>
          {results.length ? results.map(it => <Link key={it.href} href={it.href} onClick={() => setSearchOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-[#f1f1f1] focus:bg-[#f1f1f1]"><it.icon size={15} className="shrink-0 text-[#616161]"/><span className="flex-1">{it.label}</span><span className="hidden text-xs text-[#616161] sm:inline">{it.group}</span></Link>) : <p className="p-3 text-sm text-[#616161]">No matching modules.</p>}
        </div>}
      </div>
      <a href="/" target="_blank" rel="noopener noreferrer" className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-2 text-sm text-[#363940] hover:bg-[#eff0f2]" aria-label="View public website"><ExternalLink size={14}/><span className="hidden lg:inline">View site</span></a>
      <details className={styles.account}>
        <summary aria-label="Account menu" className="flex cursor-pointer list-none items-center gap-2 rounded-lg p-1 text-[#363940]"><span className={styles.avatar}>{(email[0] || "A").toUpperCase()}</span><ChevronDown size={11} className="hidden sm:block"/></summary>
        <div className={styles.accountMenu}><p className="text-xs text-[#616161]">Signed in as</p><p className="break-all py-1 text-sm font-medium">{email || "Administrator"}</p><form action={signOut} className="mt-2 border-t pt-2"><button type="submit" className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm hover:bg-[#f1f1f1]"><LogOut size={14}/> Sign out</button></form></div>
      </details>
    </header>

        <div className="mx-auto flex max-w-[1380px] items-center gap-2 px-4 pt-5 text-xs text-[#616161] sm:px-7 lg:px-10"><Link href="/admin" className="hover:underline">Workspace</Link><span aria-hidden="true">/</span><span className="font-medium text-[#303030]">{active?.label || "Administration"}</span></div>
        <div className="mx-auto max-w-[1380px] px-4 pb-10 pt-4 sm:px-7 lg:px-10">{children}</div>
      </div>
    </div>
  </div>;
}
