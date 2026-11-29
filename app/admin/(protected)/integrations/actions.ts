"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";

const RULES: Record<string, { re: RegExp; msg: string }> = {
  gtmId: { re: /^GTM-[A-Z0-9]{4,12}$/, msg: "Tag Manager ID looks like GTM-XXXXXXX." },
  ga4Id: { re: /^G-[A-Z0-9]{6,12}$/, msg: "Analytics ID looks like G-XXXXXXXXXX." },
  metaPixelId: { re: /^\d{8,20}$/, msg: "Meta Pixel ID must be numbers only." },
  googleVerification: { re: /^[A-Za-z0-9_-]{8,120}$/, msg: "Verification code has letters, numbers, - or _ only." },
  metaVerification: { re: /^[A-Za-z0-9_-]{8,120}$/, msg: "Verification code has letters, numbers, - or _ only." },
};

export async function saveIntegrations(formData: FormData): Promise<{ error?: string } | void> {
  await requireAdmin();
  const data: Record<string, string> = {};
  for (const [k, rule] of Object.entries(RULES)) {
    const v = String(formData.get(k) ?? "").trim();
    if (v && !rule.re.test(v)) return { error: rule.msg };
    data[k] = v;
  }
  await adminDb().collection("settings").doc("site").set({ ...data, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  revalidatePath("/", "layout");
  redirect("/admin/integrations?saved=1");
}
