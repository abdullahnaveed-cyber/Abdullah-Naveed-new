// Order and visibility of home page sections. Saved in settings/site as homeOrder and homeHidden.
import { adminDb, firebaseConfigured } from "./firebase-admin";
import { mergeSectionOrder } from "./home-content";

export const HOME_SECTIONS = [
  { key: "hero", label: "Hero (photo, name, roles)" },
  { key: "path", label: "Three paths (grow, learn, hire)" },
  { key: "about", label: "About" },
  { key: "proof", label: "Professional affiliations (logos)" },
  { key: "problems", label: "Problems I solve" },
  { key: "method", label: "Method (3 steps)" },
  { key: "work", label: "Courses and selected work" },
  { key: "activities", label: "Events & Activities" },
  { key: "testimonials", label: "Testimonials" },
  { key: "insights", label: "Latest Insights & Articles" },
  { key: "guide", label: "Free guide call to action" },
  { key: "faq", label: "FAQ" },
] as const;

export type SectionKey = (typeof HOME_SECTIONS)[number]["key"];
export type HomeLayoutItem = { key: SectionKey; label: string; visible: boolean };

const split = (v: unknown) => (typeof v === "string" ? v.split(",").map((x) => x.trim()).filter(Boolean) : []);

export async function getHomeLayout(): Promise<HomeLayoutItem[]> {
  let order: string[] = [];
  let hidden: string[] = [];
  if (firebaseConfigured) {
    try {
      const d = (await adminDb().collection("settings").doc("site").get()).data() ?? {};
      order = split(d.homeOrder);
      hidden = split(d.homeHidden);
    } catch (err) {
      console.error("home layout read failed", err);
    }
  }
  const known: string[] = HOME_SECTIONS.map((s) => s.key);
  const keys = mergeSectionOrder(known, order);
  return keys.map((k) => {
    const s = HOME_SECTIONS.find((x) => x.key === k)!;
    return { key: s.key, label: s.label, visible: !hidden.includes(k) };
  });
}
