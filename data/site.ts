// Single source of truth for site text and links. Edit here.
const rawUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
if (process.env.VERCEL_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL) {
  console.warn("NEXT_PUBLIC_SITE_URL is not set. Falling back to the Vercel production domain. Set it to your real domain.");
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
  bookCall: { label: "Book Free Call", href: "/contact#book" },
  portrait: { src: "/portrait.png", alt: "Portrait of Abdullah Naveed" },
} as const;

export const navLinks = [
  { label: "About", href: "/about" },
  { label: "Consulting", href: "/consulting" },
  { label: "Training", href: "/training" },
  { label: "Activities", href: "/activities" },
  { label: "Work with me", href: "/work-with-me" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

export const heroRoles: readonly string[] = [];

export const paths = [
  { title: "I want to grow my business", hint: "Explore consulting", href: "/consulting", cta: "path-consulting" },
  { title: "I want to learn a skill", hint: "Explore courses", href: "/training", cta: "path-training" },
  { title: "I want to hire you or your agency", hint: "Explore project enquiries", href: "/work-with-me", cta: "path-hire" },
] as const;
