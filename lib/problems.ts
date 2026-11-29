import type { Settings, SettingsKey } from "@/lib/settings";
import type { ProblemCard } from "@/components/sections/Problems";

type Items = { business: ProblemCard[]; students: ProblemCard[] };

function build(prefix: "biz" | "stu", base: ProblemCard[], cfg: Settings): ProblemCard[] {
  return base
    .slice(0, 4)
    .map((card, i) => ({
      ...card, // keeps icon and iconUrl (the custom icon)
      title: cfg[`${prefix}${i + 1}Title` as SettingsKey] || card.title,
      text: cfg[`${prefix}${i + 1}Text` as SettingsKey] || card.text,
    }))
    .filter((c) => c.title.trim() !== ""); // an empty title saved on purpose hides the card
}

export function buildProblemItems(base: Items, cfg: Settings): Items {
  return { business: build("biz", base.business, cfg), students: build("stu", base.students, cfg) };
}