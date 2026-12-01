// Pure import rules shared by the admin action and tests.
export type ImportFaq = { q: string; a: string; order: number; row: number };
export const MAX_FAQ_ROWS = 200;
export const MAX_FAQ_FILE_BYTES = 1024 * 1024;
export function faqQuestionKey(q: string): string {
  return q.normalize("NFKC").toLowerCase().trim().replace(/\s+/gu, " ").replace(/[?!.\s]+$/gu, "");
}
export function parseFaqRows(rows: readonly (readonly unknown[])[]) {
  const header = rows[0]?.map((v) => typeof v === "string" ? v.trim().toLowerCase() : "") ?? [];
  if (["question", "answer", "order"].some((h) => header.filter((v) => v === h).length !== 1)) {
    throw new Error("The first row must contain Question, Answer and Order (once each).");
  }
  if (rows.length - 1 > MAX_FAQ_ROWS) throw new Error(`Upload up to ${MAX_FAQ_ROWS} rows per file.`);
  const [qi, ai, oi] = ["question", "answer", "order"].map((h) => header.indexOf(h));
  const valid: ImportFaq[] = [];
  const invalid: string[] = [];
  const blank = (v: unknown) => v == null || (typeof v === "string" && !v.trim());
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (r.every(blank)) continue;
    const q = typeof r[qi] === "string" ? r[qi].trim() : "";
    const a = typeof r[ai] === "string" ? r[ai].trim() : "";
    const raw = r[oi];
    const order = blank(raw) ? (i * 10) : (typeof raw === "number" || typeof raw === "string" ? Number(raw) : NaN);
    if (!faqQuestionKey(q) || q.length > 200 || !a || a.length > 800 || !Number.isSafeInteger(order)) {
      invalid.push(`Row ${i + 1}: Question (max 200), Answer (max 800) and a whole-number Order are required. Order may be blank.`);
      continue;
    }
    valid.push({ q, a, order, row: i + 1 });
  }
  return { valid, invalid };
}
export function selectNewFaqs(rows: readonly ImportFaq[], existingQuestions: readonly string[]) {
  const seen = new Set(existingQuestions.map(faqQuestionKey));
  const added: ImportFaq[] = [];
  const skipped: number[] = [];
  for (const row of rows) {
    const key = faqQuestionKey(row.q);
    if (seen.has(key)) { skipped.push(row.row); continue; }
    seen.add(key);
    added.push(row);
  }
  return { added, skipped };
}
