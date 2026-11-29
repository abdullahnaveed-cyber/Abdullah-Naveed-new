"use server";
import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { editSections } from "@/lib/edit-sections";
import { checkSetting } from "@/lib/settings-check";
import { isImageKey, persistImage } from "@/lib/media";
import type { SettingsKey } from "@/lib/settings";

const ALLOWED = new Set(editSections.flatMap((s) => s.keys));

// Saves the fields of one section of the editor into settings/site (same place Site settings uses).
export async function saveEditor(formData: FormData): Promise<{ values: Record<string, string> } | { error: string }> {
  await requireAdmin();
  const data: Record<string, string> = {};
  for (const [k, raw] of formData.entries()) {
    if (typeof raw !== "string" || !ALLOWED.has(k)) continue;
    const v = raw.trim();
    const err = checkSetting(k as SettingsKey, v);
    if (err) return { error: err };
    data[k] = v;
  }
  if (Object.keys(data).length === 0) return { error: "Nothing to save." };
  try {
    for (const k of Object.keys(data)) {
      if (isImageKey(k)) data[k] = await persistImage(k, data[k]);
    }
    await adminDb().collection("settings").doc("site").set({ ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  } catch (err) {
    console.error("editor save failed", err);
    return { error: "Could not save. Please try again." };
  }
  revalidatePath("/", "layout");
  return { values: data };
}
