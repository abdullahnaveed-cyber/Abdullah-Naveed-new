// Single source of truth for site text and links. Edit here.
// Canonical domain. Never fall back to the Vercel project domain
// (abdullah-site-alpha.vercel.app) — that leaked into robots/sitemap/OG.
const rawUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://itsabdullahnaveed.vercel.app");
if (process.env.VERCEL_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL) {
  console.warn("NEXT_PUBLIC_SITE_URL is not set. Falling back to https://itsabdullahnaveed.vercel.app. Set NEXT_PUBLIC_SITE_URL in Vercel Production.");
}
export const SITE_URL = rawUrl.replace(/\/$/, "");
export const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX === "true" || process.env.APP_ENV === "staging" || process.env.VERCEL_ENV === "preview";

export const site = {
  name: "Abdullah Naveed",
  wordmark: "Abdullah Naveed",
  handle: "",
  location: "",
  positioning: "",
  description:
    "Official website of Abdullah Naveed.",
  valueStatement: "",
  bookCall: { label: "Book a free call", href: "/contact#book" },
  portrait: { src: "/portrait.png", alt: "Portrait of Abdullah Naveed" },
} as const;

export const navLinks = [
  { label: "About", href: "/about" },
  { label: "Consulting", href: "/consulting" },
  { label: "Training", href: "/training" },
  { label: "Work with me", href: "/work-with-me" },
  { label: "Books", href: "/books" },
  { label: "Free resources", href: "/resources" },
  // Activities/Gallery + Blog restored to nav 2026-12-25 (the pages had
  // disappeared from the menu). Pages exist with premium empty states; Admin > Pages
  // ON/OFF toggle can still hide them.
  { label: "Activities", href: "/activities" },
  { label: "Blog", href: "/blog" },
  { label: "Apply", href: "/apply" },
  { label: "Contact", href: "/contact" },
] as const;

export const heroRoles: readonly string[] = [];

export const paths = [
  { title: "I want to grow my business", hint: "Explore consulting", href: "/consulting", cta: "path-consulting" },
  { title: "I want to learn a skill", hint: "Explore courses", href: "/training", cta: "path-training" },
  { title: "I want to hire you or your agency", hint: "Explore project enquiries", href: "/work-with-me", cta: "path-hire" },
] as const;
