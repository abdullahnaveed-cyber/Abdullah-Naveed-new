"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { importFaqBatch } from "@/app/admin/(protected)/content/faq-import-actions";
import { detectFaqMapping, parseFaqRows, validFaqMapping, FAQ_BATCH_SIZE, type FaqMapping } from "@/lib/faq-import";
import { Card, CardHeader, Notice, btnDark, btnLight, input } from "./ui";

type Sheet = { sheet: string; data: readonly (readonly unknown[])[] };
type Progress = { processed: number; total: number; added: number; skipped: number[]; complete: boolean };
const emptyMapping: FaqMapping = { question: -1, answer: -1, order: -1, startRow: 2 };
function columnName(index: number) {
  let n = index + 1, label = "";
  while (n > 0) { n--; label = String.fromCharCode(65 + n % 26) + label; n = Math.floor(n / 26); }
  return label;
}
export function FaqBulkUpload() {
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [sheetIndex, setSheetIndex] = useState(0);
  const [mapping, setMapping] = useState<FaqMapping>(emptyMapping);
  const [busy, setBusy] = useState<"reading" | "saving" | null>(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<Progress | null>(null);
  const lock = useRef(false);
  const selected = sheets[sheetIndex];
  const columnCount = useMemo(() => selected?.data.reduce((max, row) => Math.max(max, row.length), 0) ?? 0, [selected]);
  const parsed = useMemo(() => selected && validFaqMapping(mapping) && mapping.question < columnCount && mapping.answer < columnCount && mapping.order < columnCount ? parseFaqRows(selected.data, mapping) : null, [selected, mapping, columnCount]);
  const columns = Array.from({ length: columnCount }, (_, i) => {
    const value = selected?.data[mapping.startRow - 2]?.[i];
    return { index: i, label: `${columnName(i)}${typeof value === "string" && value.trim() ? ` — ${value.slice(0, 80)}` : ""}` };
  });
  function chooseSheet(all: Sheet[], index: number) {
    setSheetIndex(index);
    setMapping(detectFaqMapping(all[index]?.data ?? []) ?? { ...emptyMapping });
    setProgress(null); setError("");
  }
  async function loadFile(file?: File) {
    if (lock.current) return;
    setSheets([]); setProgress(null); setError("");
    if (!file) return;
    if (!file.size || !file.name.toLowerCase().endsWith(".xlsx")) { setError("Choose a non-empty .xlsx workbook."); return; }
    lock.current = true; setBusy("reading");
    try {
      // Read locally, so the original workbook never hits the server request-size limit.
      const { default: readWorkbook } = await import("read-excel-file/browser");
      const all: Sheet[] = await readWorkbook(file);
      if (!all.length) throw new Error("Empty workbook");
      setSheets(all);
      const best = all.findIndex(s => detectFaqMapping(s.data));
      chooseSheet(all, best >= 0 ? best : 0);
    } catch {
      setError("Could not open this Excel workbook. Check that it is a valid, unencrypted .xlsx file. No records were saved.");
    } finally { lock.current = false; setBusy(null); }
  }
  function updateMapping(part: Partial<FaqMapping>) { setMapping(old => ({ ...old, ...part })); setProgress(null); setError(""); }
  async function save() {
    if (lock.current || !parsed?.valid.length) return;
    lock.current = true; setBusy("saving"); setError("");
    const rows = parsed.valid;
    let state: Progress = { processed: 0, total: rows.length, added: 0, skipped: [], complete: false };
    setProgress(state);
    try {
      for (let i = 0; i < rows.length; i += FAQ_BATCH_SIZE) {
        const batch = rows.slice(i, i + FAQ_BATCH_SIZE);
        const result = await importFaqBatch(batch);
        if (result.error || result.added === undefined) throw new Error(result.error || "No confirmation received for this batch.");
        state = { ...state, processed: state.processed + batch.length, added: state.added + result.added, skipped: [...state.skipped, ...(result.skipped ?? [])] };
        setProgress(state);
      }
      setProgress({ ...state, complete: true });
    } catch {
      setError("Import stopped before all batches were confirmed. Saved records are retained. Retry the same selection to skip existing questions and import the rest.");
    } finally { lock.current = false; setBusy(null); }
  }
  return (
    <Card className="mb-6">
      <CardHeader title="Bulk upload — SEO FAQs" action={<Link href="/admin/content/seoFaqs" className={btnLight}>Manage SEO FAQs</Link>} />
      <div className="space-y-4 p-5">
        <p className="text-sm text-[#616161]">Choose any .xlsx workbook, select a worksheet and map its columns. No fixed row limit or required template. New questions appear only in the private admin FAQ preview at /faq; existing questions are skipped.</p>
        <a href="/faq-bulk-upload-template.xlsx" download className="text-sm font-medium underline">Download optional Excel template</a>
        <div>
          <label htmlFor="faq-xlsx" className="mb-1 block text-sm font-medium">Excel workbook (.xlsx)</label>
          <input id="faq-xlsx" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className={input} disabled={!!busy} onChange={e => void loadFile(e.currentTarget.files?.[0])} />
          <p className="mt-1 text-xs text-[#616161]">{busy === "reading" ? "Reading workbook…" : "Large workbooks are read on your device and imported in batches. Keep this tab open during import."}</p>
        </div>
        {selected && <fieldset disabled={!!busy} className="space-y-3 rounded-lg border border-[#e3e3e3] p-4">
          <legend className="px-1 text-sm font-semibold">Map your columns</legend>
          <label className="block text-sm">Worksheet<select className={`${input} mt-1`} value={sheetIndex} onChange={e => chooseSheet(sheets, Number(e.target.value))}>{sheets.map((s, i) => <option key={i} value={i}>{s.sheet}</option>)}</select></label>
          <label className="block text-sm">First data row (1 if there is no header)<input className={`${input} mt-1`} type="number" min={1} step={1} value={mapping.startRow || ""} onChange={e => updateMapping({ startRow: Number(e.target.value) })}/></label>
          <div className="grid gap-3 sm:grid-cols-3">
            {(["question", "answer", "order"] as const).map(key => <label key={key} className="block text-sm capitalize">{key}{key === "order" ? " (optional)" : " *"}<select className={`${input} mt-1`} value={mapping[key]} onChange={e => updateMapping({ [key]: Number(e.target.value) })}><option value={-1}>{key === "order" ? "Automatic order" : "Choose column"}</option>{columns.map(c => <option key={c.index} value={c.index}>{c.label}</option>)}</select></label>)}
          </div>
          {!parsed && <p className="text-sm text-[#8e1f0b]">Choose distinct question and answer columns and a valid first data row.</p>}
          {parsed && <div className="space-y-2 text-sm">
            <p className="font-medium">{parsed.valid.length.toLocaleString()} valid rows · {parsed.invalid.length.toLocaleString()} invalid rows</p>
            {parsed.valid.slice(0, 3).map(r => <div key={r.row} className="break-words rounded-md bg-[#f6f6f7] p-3"><p className="font-medium">Row {r.row}: {r.q}</p><p>{r.a}</p></div>)}
            {!!parsed.invalid.length && <details><summary className="cursor-pointer font-medium text-[#8e1f0b]">View invalid rows (these will not be imported)</summary><ul className="mt-2 max-h-48 list-disc overflow-auto pl-5 text-[#8e1f0b]">{parsed.invalid.map(message => <li key={message}>{message}</li>)}</ul></details>}
            <button type="button" disabled={!!busy || !parsed.valid.length} className={btnDark} onClick={() => void save()}>{busy === "saving" ? "Importing…" : progress && !progress.complete ? "Retry import" : `Import ${parsed.valid.length.toLocaleString()} FAQs`}</button>
          </div>}
        </fieldset>}
        {error && <Notice kind="error">{error}</Notice>}
        {progress && <div role="status" className="space-y-2 rounded-lg border border-[#e3e3e3] p-4 text-sm">
          <p className="font-semibold">{progress.complete ? "Import complete" : "Confirmed progress"}: {progress.processed.toLocaleString()} / {progress.total.toLocaleString()} rows</p>
          <progress className="w-full accent-[#303030]" value={progress.processed} max={progress.total} aria-label="FAQ import progress" />
          <p>{progress.added.toLocaleString()} added · {progress.skipped.length.toLocaleString()} duplicates skipped · {parsed?.invalid.length ?? 0} invalid rows</p>
          {!!progress.skipped.length && <details><summary className="cursor-pointer">Duplicate Excel rows</summary><p className="max-h-32 overflow-auto break-words">{progress.skipped.join(", ")}</p></details>}
        </div>}
      </div>
    </Card>
  );
}
