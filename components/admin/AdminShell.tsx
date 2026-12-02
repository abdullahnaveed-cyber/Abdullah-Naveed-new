"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Inbox, FileText, GraduationCap, Briefcase, Quote, HelpCircle, Wrench, CalendarDays, LayoutTemplate, Settings, LogOut, Menu, X, Plug, Paintbrush, UserRound, Award, Trophy, Target, Code2, Download, BookOpen, Lightbulb, EyeOff } from "@/components/icons/FilledIcons";

const groups = [
  { title: "", items: [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Leads", href: "/admin/leads", icon: Inbox },
  ] },
  { title: "About page", items: [
    { label: "Cards (current & past)", href: "/admin/content/roles", icon: UserRound },
    { label: "Education", href: "/admin/content/education", icon: BookOpen },
    { label: "Certifications", href: "/admin/content/certifications", icon: Award },
    { label: "Achievements", href: "/admin/content/achievements", icon: Trophy },
    { label: "Areas of expertise", href: "/admin/content/expertise", icon: Target },
    { label: "Technical skills", href: "/admin/content/skills", icon: Code2 },
    { label: "CV Manager", href: "/admin/cv", icon: Download },
    { label: "Legacy CV link", href: "/admin/content/cv", icon: Download },
  ] },
  { title: "Content", items: [
    { label: "Blog posts", href: "/admin/content/posts", icon: FileText },
    { label: "Courses", href: "/admin/content/courses", icon: GraduationCap },
    { label: "Professional affiliations", href: "/admin/content/affiliations", icon: Briefcase },
    { label: "Selected work", href: "/admin/content/work", icon: Briefcase },
    { label: "Problem cards", href: "/admin/content/problems", icon: Lightbulb },
    { label: "Testimonials", href: "/admin/content/testimonials", icon: Quote },
    { label: "FAQs", href: "/admin/content/faqs", icon: HelpCircle },
    { label: "Services", href: "/admin/content/services", icon: Wrench },
    { label: "Activities", href: "/admin/content/activities", icon: CalendarDays },
    { label: "Activity gallery", href: "/admin/content/activityPhotos", icon: Briefcase },
    { label: "Batches", href: "/admin/content/batches", icon: CalendarDays },
  ] },
  { title: "Website", items: [
    { label: "Visual editor", href: "/admin/editor", icon: Paintbrush },
    { label: "Page visibility", href: "/admin/content/pages", icon: EyeOff },
    { label: "Home page layout", href: "/admin/home", icon: LayoutTemplate },
    { label: "Site settings", href: "/admin/settings", icon: Settings },
    { label: "Integrations", href: "/admin/integrations", icon: Plug },
  ] },
];

export function AdminShell({ children, email, signOut }: { children: ReactNode; email: string; signOut: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <div className="flex min-h-[100svh] bg-[#f1f2f4] text-[#1a1d21]">
      {open && <button aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/40 md:hidden" />}

      <aside className={`${open ? "fixed inset-y-0 left-0 z-50 flex" : "hidden"} w-64 flex-col bg-[#1a1d21] text-white/80 md:sticky md:top-0 md:flex md:h-[100svh]`}>
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#008060] font-bold text-white">A</span>
            <span className="text-sm font-semibold text-white">Admin</span>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="md:hidden"><X size={18} /></button>
        </div>

        <nav aria-label="Admin" className="flex-1 space-y-5 overflow-y-auto px-3 pb-6">
          {groups.map((g, gi) => (
            <div key={gi}>
              {g.title && <p className="px-3 pb-1 text-xs font-medium uppercase tracking-wide text-white/40">{g.title}</p>}
              <ul className="space-y-0.5">
                {g.items.map((it) => {
                  const active = isActive(it.href);
                  const Icon = it.icon;
                  return (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${active ? "bg-white/12 text-white" : "hover:bg-white/8 hover:text-white"}`}
                      >
                        <Icon size={17} aria-hidden="true" />
                        {it.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 px-4 py-4">
          <p className="truncate text-xs text-white/50">{email}</p>
          <form action={signOut} className="mt-2">
            <button type="submit" className="flex items-center gap-2 text-sm text-white/80 hover:text-white"><LogOut size={16} /> Sign out</button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#e3e3e3] bg-white px-4 py-3 md:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-1.5 hover:bg-[#f1f2f4]"><Menu size={20} /></button>
          <span className="text-sm font-semibold">Admin</span>
        </div>
        <main className="mx-auto max-w-[1200px] px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
