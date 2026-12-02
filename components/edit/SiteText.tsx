"use client";
import { createContext, useContext, type ReactNode } from "react";
import { COPY_DEFAULTS, type CopyKey } from "@/lib/site-copy";
const CopyContext = createContext<Readonly<Record<CopyKey, string>>>(COPY_DEFAULTS);
export function SiteCopyProvider({ values, children }: { values: Record<CopyKey, string>; children: ReactNode }) {
  return <CopyContext.Provider value={values}>{children}</CopyContext.Provider>;
}
export function useSiteCopy() { return useContext(CopyContext); }
export function SiteText({ name }: { name: CopyKey }) { return <>{useSiteCopy()[name] ?? COPY_DEFAULTS[name]}</>; }
const navigation: Record<string, CopyKey> = { "/about": "copy_global_nav_about", "/consulting": "copy_global_nav_consulting", "/training": "copy_global_nav_training", "/activities": "copy_global_nav_activities", "/work-with-me": "copy_global_nav_work", "/blog": "copy_global_nav_blog", "/contact": "copy_global_nav_contact" };
export function NavigationLabel({ href, fallback }: { href: string; fallback: string }) { const copy = useSiteCopy(); return <>{navigation[href] ? copy[navigation[href]] : fallback}</>; }
