import { adminDb } from "@/lib/firebase-admin";

export type StrategyCard = {
  title: string;
  description: string;
  image: string;
};

export const DEFAULT_STRATEGY_CARDS: StrategyCard[] = [
  { title: "Strategy", description: "Get clear on who you serve, what you offer and how you stand apart.", image: "" },
  { title: "AI Systems", description: "Set up AI-assisted workflows for content, ads and follow-up so work runs faster.", image: "" },
  { title: "Growth", description: "Measure what works, fix what doesn't and scale the channels that pay off.", image: "" },
];

export async function getStrategyCards(): Promise<StrategyCard[]> {
  const snap = await adminDb().collection("settings").doc("site").get();
  const saved = snap.data()?.strategyCards as StrategyCard[] | undefined;
  if (!saved || saved.length !== 3) return DEFAULT_STRATEGY_CARDS;
  return saved.map((c, i) => ({
    title: c.title || DEFAULT_STRATEGY_CARDS[i].title,
    description: c.description || DEFAULT_STRATEGY_CARDS[i].description,
    image: c.image ?? "",
  }));
}
