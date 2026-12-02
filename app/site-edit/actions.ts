"use server";
import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { SETTINGS_FIELDS } from "@/lib/settings";
import { checkSetting } from "@/lib/settings-check";
import { isImageKey, persistImage } from "@/lib/media";

// Used by the on-site editor. Saves only the fields in the section that was edited.
export async function savePart(formData: FormData): Promise<{ error?: string } | void> {
  await requireAdmin();
  const data: Record<string, string> = {};
  for (const k of SETTINGS_FIELDS) {
    if (!formData.has(k)) continue;
    const v = String(formData.get(k) ?? "").trim();
    const err = checkSetting(k, v);
    if (err) return { error: err };
    data[k] = v;
  }
  if (Object.keys(data).length === 0) return;
  try {
    for (const k of SETTINGS_FIELDS) if (k in data && isImageKey(k)) data[k] = await persistImage(k, data[k]);
  } catch (err) {
    console.error("image save failed", err);
    return { error: "Could not save the picture. Please try again with a smaller image." };
  }
  try {
    await adminDb().collection("settings").doc("site").set({ ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  } catch (err) { console.error("editor save failed", err); return { error: "Could not save. Please try again." }; }
  revalidatePath("/", "layout");
}
