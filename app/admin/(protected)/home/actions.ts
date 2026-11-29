"use server";
import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { HOME_SECTIONS } from "@/lib/home-layout";

// Called by the drag-and-drop editor. Keys are checked against the known section list.
export async function saveHomeLayout(order: string[], hidden: string[]) {
  await requireAdmin();
  if (!Array.isArray(order) || !Array.isArray(hidden)) return;
  const known: string[] = HOME_SECTIONS.map((s) => s.key);
  const cleanOrder = order.filter((k) => known.includes(k));
  const cleanHidden = hidden.filter((k) => known.includes(k));
  await adminDb().collection("settings").doc("site").set({
    homeOrder: cleanOrder.join(","),
    homeHidden: cleanHidden.join(","),
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
  revalidatePath("/", "layout");
}
