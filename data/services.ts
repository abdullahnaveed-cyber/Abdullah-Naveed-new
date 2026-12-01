import type { SmartIconFields } from "@/lib/smart-icons";
export type Service = SmartIconFields & { title: string; text: string; icon?: string | null; consulting?: boolean; workWithMe?: boolean };
// Static fallback, used only while the Firestore "services" collection is empty.
export const services: Service[] = [
  { title: "Brand strategy", text: "Define who you serve, what you offer and how you stand apart, so your message is consistent everywhere.", consulting: true },
  { title: "AI marketing systems", text: "Set up AI-assisted workflows for content, ads and follow-up that save time without losing your voice.", consulting: true },
  { title: "E-commerce growth", text: "Improve how your online store attracts visitors and turns them into orders.", consulting: true },
  { title: "Brand identity and strategy", text: "Positioning, messaging and a consistent look for your business.", workWithMe: true },
  { title: "AI-assisted marketing", text: "Content and campaign workflows that use AI to move faster.", workWithMe: true },
  { title: "E-commerce setup and growth", text: "Build or improve your online store and the marketing behind it.", workWithMe: true },
  { title: "Performance marketing", text: "Paid campaigns tracked against the results you care about.", workWithMe: true },
  { title: "Graphic and video design", text: "Designs and animated videos for your brand and campaigns.", workWithMe: true },
];
