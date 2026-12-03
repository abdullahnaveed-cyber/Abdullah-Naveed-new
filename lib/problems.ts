import type { Settings, SettingsKey } from "@/lib/settings";
import type { ProblemCard } from "@/components/sections/Problems";

type Items = { business: ProblemCard[]; students: ProblemCard[] };
export type ProblemItems = Items & { source: "firestore" | "fallback" };

function build(prefix: "biz" | "stu", base: ProblemCard[], cfg: Settings): ProblemCard[] {
  return Array.from({ length: 4 }, (_, i): ProblemCard => base[i] ?? { title: "", text: "", icon: "target" })
    .map((card, i) => ({
      ...card, // keeps icon and iconUrl (the custom icon)
      title: cfg[`${prefix}${i + 1}Title` as SettingsKey] || card.title,
      text: cfg[`${prefix}${i + 1}Text` as SettingsKey] || card.text,
    }))
    .filter((c) => c.title.trim() !== "");
}

export function buildProblemItems(base: ProblemItems, cfg: Settings): Items {
  // Saved Problem cards are authoritative, including their title, description,
  // audience, order and uploaded icon. Legacy Visual Editor text is fallback only.
  if (base.source === "firestore") {
    return { business: base.business, students: base.students };
  }
  return { business: build("biz", base.business, cfg), students: build("stu", base.students, cfg) };
}
