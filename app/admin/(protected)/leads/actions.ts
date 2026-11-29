"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";

const ID = /^[A-Za-z0-9_-]{5,60}$/;
const STATUSES = ["new", "contacted", "closed"] as const;

// Server actions are public endpoints: always re-check the admin session here.
export async function setLeadStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!ID.test(id) || !(STATUSES as readonly string[]).includes(status)) return;
  await adminDb().collection("leads").doc(id).update({ status });
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}

export async function deleteLead(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!ID.test(id)) return;
  await adminDb().collection("leads").doc(id).delete();
  revalidatePath("/admin/leads");
  revalidatePath("/admin");
}
