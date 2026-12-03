"use server";
import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { faqQuestionKey, FAQ_BATCH_SIZE, validateFaqRecord, selectNewFaqs, type ImportFaq } from "@/lib/faq-import";

export type FaqImportResult = { error?: string; added?: number; skipped?: number[] };

export async function importFaqBatch(rows: unknown): Promise<FaqImportResult> {
  await requireAdmin();
  if (!Array.isArray(rows) || !rows.length || rows.length > FAQ_BATCH_SIZE) return { error: "Invalid import batch. Please reload the importer and retry." };
  const valid: ImportFaq[] = [];
  for (const row of rows) {
    const record = validateFaqRecord(row);
    if (!record) return { error: "Invalid FAQ in this batch. Check the question, answer and order before retrying." };
    valid.push(record);
  }
  try {
    const db = adminDb();
    const imported = db.collection("seoFaqs");
    const result = await db.runTransaction(async (tx) => {
      // Recheck both collections on every batch. Never replace existing records.
      const regular = await tx.get(db.collection("faqs"));
      const seo = await tx.get(imported);
      const existing = [...regular.docs, ...seo.docs].map(d => d.data().q).filter((q): q is string => typeof q === "string");
      const selection = selectNewFaqs(valid, existing);
      for (const { q, a, order } of selection.added) {
        const id = createHash("sha256").update(faqQuestionKey(q)).digest("hex");
        tx.create(imported.doc(id), { q, a, order, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      }
      return { added: selection.added.length, skipped: selection.skipped };
    });
    revalidatePath("/faq");
    revalidatePath("/admin/content/faqs");
    revalidatePath("/admin/content/seoFaqs");
    return result;
  } catch (err) {
    console.error("FAQ import batch failed", err);
    return { error: "This batch could not be confirmed. Earlier saved batches are kept. Retry the same file; existing questions are skipped." };
  }
}
