// Browser parsing and server validation share the same record rules.
export type ImportFaq = { q: string; a: string; order: number; row: number };
export type FaqMapping = { question: number; answer: number; order: number; startRow: number };
// This bounds one request, not the number of FAQs in a workbook.
export const FAQ_BATCH_SIZE = 100;
const QUESTION_MAX = 200;
const ANSWER_MAX = 800;
export function faqQuestionKey(q: string): string {
  return q.normalize("NFKC").toLowerCase().trim().replace(/\s+/gu, " ").replace(/[?!.\s]+$/gu, "");
}
const blank = (v: unknown) => v == null || (typeof v === "string" && !v.trim());
const normalizedHeader = (v: unknown) => typeof v === "string" ? v.normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "") : "";
const aliases = {
  question: ["question", "questions", "q", "faq", "faqquestion", "faqquestions"],
  answer: ["answer", "answers", "a", "response", "faqanswer", "faqanswers"],
  order: ["order", "sortorder", "displayorder", "position", "sort", "sequence"],
};
export function detectFaqMapping(rows: readonly (readonly unknown[])[]): FaqMapping | undefined {
  // Inspect the first 50 rows for titles, introductory lines and common column names.
  for (let i = 0; i < Math.min(rows.length, 50); i++) {
    const h = rows[i].map(normalizedHeader);
    const question = h.findIndex(x => aliases.question.includes(x));
    const answer = h.findIndex(x => aliases.answer.includes(x));
    if (question >= 0 && answer >= 0) return { question, answer, order: h.findIndex(x => aliases.order.includes(x)), startRow: i + 2 };
  }
}
export function validFaqMapping(m: FaqMapping) {
  return [m.question, m.answer, m.order, m.startRow].every(Number.isSafeInteger) && m.question >= 0 && m.answer >= 0 && m.question !== m.answer && m.order >= -1 && (m.order === -1 || (m.order !== m.question && m.order !== m.answer)) && m.startRow >= 1;
}
export function validateFaqRecord(value: unknown): ImportFaq | undefined {
  if (!value || typeof value !== "object") return;
  const r = value as Partial<ImportFaq>;
  const q = typeof r.q === "string" ? r.q.trim() : "";
  const a = typeof r.a === "string" ? r.a.trim() : "";
  if (!faqQuestionKey(q) || q.length > QUESTION_MAX || !a || a.length > ANSWER_MAX || typeof r.order !== "number" || !Number.isSafeInteger(r.order) || typeof r.row !== "number" || !Number.isSafeInteger(r.row) || r.row < 1) return;
  return { q, a, order: r.order, row: r.row };
}
export function parseFaqRows(rows: readonly (readonly unknown[])[], mapping = detectFaqMapping(rows)) {
  if (!mapping || !validFaqMapping(mapping)) throw new Error("Select different Question and Answer columns, an optional Order column, and the first data row.");
  const valid: ImportFaq[] = [];
  const invalid: string[] = [];
  for (let i = mapping.startRow - 1; i < rows.length; i++) {
    const r = rows[i];
    if (r.every(blank)) continue;
    const q = r[mapping.question];
    const a = r[mapping.answer];
    const raw = mapping.order === -1 ? undefined : r[mapping.order];
    const order = blank(raw) ? ((i - mapping.startRow + 2) * 10) : (typeof raw === "number" || typeof raw === "string" ? Number(raw) : NaN);
    const record = validateFaqRecord({ q, a, order, row: i + 1 });
    if (!record) {
      invalid.push(`Row ${i + 1}: Question (max ${QUESTION_MAX} characters), Answer (max ${ANSWER_MAX} characters) and a whole-number Order are required. Order may be blank.`);
      continue;
    }
    valid.push(record);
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
