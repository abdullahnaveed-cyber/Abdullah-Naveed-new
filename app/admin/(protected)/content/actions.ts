"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { collections } from "@/lib/admin-collections";
import { slugify } from "@/lib/slug";

const ID = /^[A-Za-z0-9_-]{1,80}$/;
// Images are stored inside the Firestore document (1 MiB limit), so keep them small.
const MAX_IMAGE_CHARS = 700_000;
type Result = { error?: string } | void;

// Server actions are public endpoints: always re-check the admin session first.
export async function saveItem(formData: FormData): Promise<Result> {
  await requireAdmin();
  const key = String(formData.get("collection") ?? "");
  const cfg = collections[key];
  if (!cfg) return;
  const editId = String(formData.get("id") ?? "");
  if (editId && !ID.test(editId)) return;

  const data: Record<string, string | number | boolean> = {};
  for (const f of cfg.fields) {
    if (editId && f.readonlyOnEdit) continue;
    const raw = formData.get(f.name);
    if (f.type === "checkbox") { data[f.name] = raw === "on"; continue; }
    if (f.type === "image") {
      const img = typeof raw === "string" ? raw : "";
      if (img && !/^data:image\/(jpeg|png|webp);base64,/.test(img)) return { error: `${f.label} must be a JPG, PNG or WebP image.` };
      if (img.length > MAX_IMAGE_CHARS) return { error: `${f.label} is too large. Please use a smaller picture.` };
      data[f.name] = img;
      continue;
    }
    const v = typeof raw === "string" ? raw.trim() : "";
    if (f.type === "select" && v && !(f.options ?? []).includes(v)) return { error: `${f.label} is not a valid choice.` };
    if (f.type === "number") { const n = Number(v); data[f.name] = v && Number.isFinite(n) ? n : 0; continue; }
    if (f.required && !v) return { error: `${f.label} is required.` };
    if (f.max && v.length > f.max) return { error: `${f.label} is too long (max ${f.max} characters).` };
    if (f.type === "date" && v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return { error: `${f.label} must be a valid date.` };
    if (f.pattern && v && !f.pattern.test(v)) return { error: f.patternMessage ?? `${f.label} is not valid.` };
    data[f.name] = v;
  }

  const col = adminDb().collection(key);
  if (key === "courses") {
    const previous = editId ? (await col.doc(editId).get()).data() : undefined;
    const previousSlug = typeof previous?.slug === "string" && previous.slug ? previous.slug : slugify(String(previous?.title ?? ""));
    const slug = String(data.slug || previousSlug || slugify(String(data.title ?? "")));
    if (!/^[a-z0-9-]{1,120}$/.test(slug)) return { error: "Course web address must use lowercase letters, numbers and hyphens." };
    const existing = await col.get();
    const duplicate = existing.docs.some((doc) => {
      const item = doc.data();
      const itemSlug = (typeof item.slug === "string" && item.slug) || slugify(String(item.title ?? "")) || doc.id;
      return doc.id !== editId && itemSlug === slug;
    });
    if (duplicate) return { error: "This course web address is already in use. Choose a different one." };
    data.slug = slug;
  }
  let dest: string;
  if (editId) {
    await col.doc(editId).set({ ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    dest = `/admin/content/${key}/${editId}`;
  } else if (cfg.idField) {
    const id = String(data[cfg.idField]);
    if (!ID.test(id)) return { error: "Invalid slug. Use lowercase letters, numbers and hyphens." };
    const ref = col.doc(id);
    if ((await ref.get()).exists) return { error: `A ${cfg.singular} with "${id}" already exists. Change the slug.` };
    await ref.set({ ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    dest = `/admin/content/${key}/${id}`;
  } else {
    const ref = await col.add({ ...data, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    dest = `/admin/content/${key}/${ref.id}`;
  }
  revalidatePath("/", "layout");
  redirect(`${dest}?saved=1`);
}

export async function deleteItem(formData: FormData) {
  await requireAdmin();
  const key = String(formData.get("collection") ?? "");
  const id = String(formData.get("id") ?? "");
  if (!collections[key] || !ID.test(id)) return;
  await adminDb().collection(key).doc(id).delete();
  revalidatePath("/", "layout");
  redirect(`/admin/content/${key}?saved=${encodeURIComponent("Deleted.")}`);
}
