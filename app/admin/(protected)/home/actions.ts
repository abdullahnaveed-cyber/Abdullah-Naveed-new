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
export async function saveStrategyCards(formData: FormData) {
  await requireAdmin();

  const cards = [0, 1, 2].map((i) => {
    const image = String(formData.get(`image${i}`) ?? "");
    return {
      title: String(formData.get(`title${i}`) ?? "").slice(0, 80),
      description: String(formData.get(`description${i}`) ?? "").slice(0, 300),
      // Only accept data URLs for images, so arbitrary text can't be stored here
      image: image.startsWith("data:image/") ? image : "",
    };
  });

  await adminDb().collection("settings").doc("site").set(
    { strategyCards: cards, updatedAt: FieldValue.serverTimestamp() },
    { merge: true },
  );
  revalidatePath("/", "layout");
}

// Enable only the testimonial section; never change other section order or visibility.
export async function showHomeTestimonials() {
  await requireAdmin();
  const db = adminDb();
  const ref = db.collection("settings").doc("site");
  await db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    const raw = snap.data()?.homeHidden;
    const hidden = typeof raw === "string" ? raw.split(",").map(k => k.trim()).filter(Boolean) : [];
    transaction.set(ref, { homeHidden: hidden.filter(k => k !== "testimonials").join(","), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  });
  revalidatePath("/", "layout");
  revalidatePath("/admin/content/testimonials");
}
