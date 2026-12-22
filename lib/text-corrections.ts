// Safe display corrections for known Firestore copy mistakes (2026-12-22 night
// check). Exact-string only, so admin content is never rewritten beyond these.
// Fixing the source text in admin remains welcome; these stop the typos and the
// mixed booking labels from reaching visitors in the meantime.
const REPLACEMENTS: Array<[RegExp, string]> = [
  [/optimizing deivery/gi, "optimizing delivery"],
  [/\bMatric In\b/g, "Matric in"],
];
// One booking label everywhere: "Book a free call".
const EXACT_LABELS: Record<string, string> = {
  "Request a call": "Book a free call",
  "Book Free Call": "Book a free call",
  "Book a Free Call": "Book a free call",
  "Book a free introductory call": "Book a free call",
};
export function fixDisplayText(value: string): string {
  if (!value) return value;
  const exact = EXACT_LABELS[value.trim()];
  if (exact) return exact;
  let out = value;
  for (const [pattern, replacement] of REPLACEMENTS) out = out.replace(pattern, replacement);
  return out;
}
