import { adminDb } from "@/lib/firebase-admin";

export type SiteContent = Record<string, string | undefined>;

export async function getSiteContent(): Promise<SiteContent> {
  try {
    const snap = await adminDb().collection("settings").doc("site").get();
    return (snap.data() as SiteContent) ?? {};
  } catch (err) {
    console.error("Firestore se site content nahi mila:", err);
    return {};
  }
}
