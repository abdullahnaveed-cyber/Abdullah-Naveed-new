import { adminDb } from "@/lib/firebase-admin";

export type PageDoc = {
  visible?: boolean;
  title?: string;
  [key: string]: unknown;
};

// Loads the pages/{slug} document. Returns null when missing or on error, so the site never crashes.
export async function getPage(slug: string): Promise<PageDoc | null> {
  try {
    const snap = await adminDb().collection("pages").doc(slug).get();
    if (!snap.exists) return null;
    return snap.data() as PageDoc;
  } catch (err) {
    console.error(`pages/${slug} failed to load:`, err);
    return null;
  }
}
