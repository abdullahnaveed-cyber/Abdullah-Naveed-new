// Page ON/OFF control (2026-12-23): Admin > Pages toggles write
// pages/{slug}.visible in Firestore. OFF = page returns 404, disappears
// from nav/footer and sitemap. Home can never be turned off.
import { cache } from "react";
import { adminDb, firebaseConfigured } from "./firebase-admin";

export const SYSTEM_PAGES = [
  { slug: "home", label: "Home", href: "/", locked: true },
  { slug: "about", label: "About", href: "/about" },
  { slug: "consulting", label: "Consulting", href: "/consulting" },
  { slug: "training", label: "Training", href: "/training" },
  { slug: "work-with-me", label: "Work with me", href: "/work-with-me" },
  { slug: "books", label: "Books", href: "/books" },
  { slug: "resources", label: "Free resources", href: "/resources" },
  { slug: "apply", label: "Apply / Admission", href: "/apply" },
  { slug: "blog", label: "Blog", href: "/blog" },
  { slug: "activities", label: "Activities", href: "/activities" },
  { slug: "testimonials", label: "Testimonials", href: "/testimonials" },
  { slug: "newsletter", label: "Newsletter", href: "/newsletter" },
  { slug: "contact", label: "Contact", href: "/contact" },
] as const;

export const getHiddenPageSlugs = cache(async (): Promise<Set<string>> => {
  if (!firebaseConfigured) return new Set();
  try {
    const snap = await adminDb().collection("pages").where("visible", "==", false).get();
    return new Set(snap.docs.map(d => d.id).filter(id => id !== "home"));
  } catch { return new Set(); }
});
export async function isPageOff(slug: string): Promise<boolean> {
  if (slug === "home") return false;
  return (await getHiddenPageSlugs()).has(slug);
}
