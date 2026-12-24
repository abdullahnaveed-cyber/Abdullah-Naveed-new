// Menu reorder (2026-12-25): header/footer menu order from Admin > Pages.
// The order is a list of hrefs in the Firestore settings/menuOrder doc; an
// href not in the list keeps its default place (at the end, original order).
import { cache } from "react";
import { adminDb, firebaseConfigured } from "./firebase-admin";

export type MenuOrder = { nav: string[]; footer: string[] };
const clean = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.startsWith("/")).slice(0, 60) : [];

export const getMenuOrder = cache(async (): Promise<MenuOrder> => {
  if (!firebaseConfigured) return { nav: [], footer: [] };
  try {
    const d = (await adminDb().collection("settings").doc("menuOrder").get()).data() ?? {};
    return { nav: clean(d.nav), footer: clean(d.footer) };
  } catch { return { nav: [], footer: [] }; }
});

export function sortByMenuOrder<T extends { href: string }>(links: readonly T[], order: string[]): T[] {
  if (!order.length) return [...links];
  const rank = new Map(order.map((href, i) => [href, i]));
  return [...links].sort((a, b) =>
    (rank.get(a.href) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.href) ?? Number.MAX_SAFE_INTEGER));
}
