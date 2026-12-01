"use server";
import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { readSheet } from "read-excel-file/node";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { faqs as staticFaqs } from "@/data/faqs";
import { faqQuestionKey, MAX_FAQ_FILE_BYTES, parseFaqRows, selectNewFaqs } from "@/lib/faq-import";

export type FaqImportResult = {
  error?: string;
  added?: number;
  skipped?: number[];
  invalid?: string[];
};

export async function importFaqs(_previous: FaqImportResult, formData: FormData): Promise<FaqImportResult> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".xlsx") || !file.size || file.size > MAX_FAQ_FILE_BYTES) {
    return { error: "Choose a non-empty .xlsx file (maximum 1 MB)." };
  }
  let parsed: ReturnType<typeof parseFaqRows>;
  try {
    const rows = await readSheet(Buffer.from(await file.arrayBuffer()), "FAQs");
    parsed = parseFaqRows(rows);
  } catch (err) {
    console.error("FAQ workbook rejected", err);
    return { error: "Could not read the FAQs sheet. Use the supplied .xlsx template with Question, Answer and Order, up to 200 rows." };
  }
  if (!parsed.valid.length && !parsed.invalid.length) return { error: "No FAQ rows found." };
  try {
    const db = adminDb();
    const imported = db.collection("seoFaqs");
    const result = await db.runTransaction(async (tx) => {
      // Check both collections before creating any documents; no existing FAQ is updated.
      const regular = await tx.get(db.collection("faqs"));
      const seo = await tx.get(imported);
      const existing = [...regular.docs, ...seo.docs].map((d) => d.data().q).filter((q): q is string => typeof q === "string");
      if (regular.empty) existing.push(...staticFaqs.map((f) => f.q));
      const selection = selectNewFaqs(parsed.valid, existing);
      for (const { q, a, order } of selection.added) {
        const id = createHash("sha256").update(faqQuestionKey(q)).digest("hex");
        tx.create(imported.doc(id), { q, a, order, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      }
      return { added: selection.added.length, skipped: selection.skipped, invalid: parsed.invalid };
    });
    revalidatePath("/faq");
    revalidatePath("/admin/content/faqs");
    revalidatePath("/admin/content/seoFaqs");
    return result;
  } catch (err) {
    console.error("FAQ import failed", err);
    return { error: "Import could not be completed. No existing FAQ was overwritten. Please retry." };
  }
}
