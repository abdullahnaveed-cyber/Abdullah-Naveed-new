"use server";
import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";

export async function uploadActivityPhoto(slug: string, image: string): Promise<{ added?: boolean; error?: string }> {
  await requireAdmin();
  if (typeof slug !== "string" || slug.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return { error: "Invalid activity." };
  if (typeof image !== "string" || image.length > 700_000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)) return { error: "Invalid or oversized image." };
  const db = adminDb();
  const activity = db.collection("activities").doc(slug);
  const id = createHash("sha256").update(slug + "\n" + image).digest("hex");
  const ref = db.collection("activityPhotos").doc(id);
  const result = await db.runTransaction(async tx => {
    const [parent, existing] = await Promise.all([tx.get(activity), tx.get(ref)]);
    if (!parent.exists) return { error: "Save the activity first." };
    if (existing.exists) return { added: false };
    tx.create(ref, { activitySlug: slug, image, caption: "", order: Date.now(), createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    return { added: true };
  });
  revalidatePath(`/activities/${slug}`);
  revalidatePath("/admin/content/activityPhotos");
  return result;
}
