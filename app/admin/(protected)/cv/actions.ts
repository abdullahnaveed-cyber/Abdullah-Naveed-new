"use server";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { cvFlags, cvKeys } from "@/lib/cv-config";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
export async function saveCv(form: FormData): Promise<{error?: string} | void> {
  await requireAdmin();
  const text = (key: string) => String(form.get(key) ?? "").trim();
  const title = text("title"), statement = text("statement"), address = text("address"), photo = text("photo");
  if (title.length > 180 || statement.length > 4000 || address.length > 250) return {error: "A profile field exceeds its limit."};
  if (photo && (!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(photo) || photo.length > 650000)) return {error: "Upload a JPEG or PNG photo under the size limit."};
  const db = adminDb(), batch = db.batch();
  const flags = Object.fromEntries([...cvFlags, ...cvKeys.map(k => `section_${k}`)].map(k => [k, form.get(k) === "on"]));
  batch.set(db.collection("cvSettings").doc("main"), {...flags, photo}, {merge:true});
  batch.set(db.collection("profile").doc("main"), {title, statement, address}, {merge:true});
  await batch.commit();
  revalidatePath("/", "layout");
  redirect("/admin/cv?saved=1");
}
