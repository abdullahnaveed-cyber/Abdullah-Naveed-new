"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { SETTINGS_FIELDS } from "@/lib/settings";
import { checkSetting } from "@/lib/settings-check";
import { isImageKey, persistImage } from "@/lib/media";

export async function saveSettings(formData: FormData): Promise<{ error?: string } | void> {
  await requireAdmin();
  const data: Record<string, string> = {};
  for (const k of SETTINGS_FIELDS) {
    if (!formData.has(k)) continue; // only fields on the open tab are saved
    const v = String(formData.get(k) ?? "").trim();
    const err = checkSetting(k, v);
    if (err) return { error: err };
    data[k] = v;
  }
  // Pictures are saved only after every field passed, so a typo never leaves a half-saved form.
  try {
    for (const k of SETTINGS_FIELDS) if (k in data && isImageKey(k)) data[k] = await persistImage(k, data[k]);
  } catch (err) {
    console.error("image save failed", err);
    return { error: "Could not save the picture. Please try again with a smaller image." };
  }
  await adminDb().collection("settings").doc("site").set({ ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}
