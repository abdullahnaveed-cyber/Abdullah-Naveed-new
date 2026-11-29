import { adminDb } from "@/lib/firebase-admin";

export type PageDoc = {
  visible?: boolean;
  title?: string;
  [key: string]: unknown;
};

// pages/{slug} document laata hai. Na mile ya error ho to null deta hai, taake site crash na ho.
export async function getPage(slug: string): Promise<PageDoc | null> {
  try {
    const snap = await adminDb().collection("pages").doc(slug).get();
    if (!snap.exists) return null;
    return snap.data() as PageDoc;
  } catch (err) {
    console.error(`pages/${slug} load nahi hua:`, err);
    return null;
  }
}
