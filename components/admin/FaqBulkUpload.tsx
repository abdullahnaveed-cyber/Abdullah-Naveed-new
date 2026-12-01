"use client";
import { useActionState } from "react";
import { importFaqs, type FaqImportResult } from "@/app/admin/(protected)/content/faq-import-actions";
import { Card, CardHeader, Notice, btnDark, btnLight, input } from "./ui";
import Link from "next/link";

const initial: FaqImportResult = {};
export function FaqBulkUpload() {
  const [result, action, pending] = useActionState(importFaqs, initial);
  return (
    <Card className="mb-6">
      <CardHeader title="Bulk upload — SEO FAQs" action={<Link href="/admin/content/seoFaqs" className={btnLight}>Manage SEO FAQs</Link>} />
      <div className="space-y-4 p-5">
        <p className="text-sm text-[#616161]">Upload an Excel file with a sheet named FAQs and columns Question, Answer, Order. New questions appear only at /faq. Existing questions are skipped, never overwritten.</p>
        <a href="/faq-bulk-upload-template.xlsx" download className="text-sm font-medium underline">Download Excel template</a>
        <form action={action} className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-56">
            <label htmlFor="faq-xlsx" className="mb-1 block text-sm font-medium">Excel file (.xlsx)</label>
            <input id="faq-xlsx" type="file" name="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required className={input} disabled={pending} />
            <p className="mt-1 text-xs text-[#616161]">Up to 200 rows and 1 MB per upload.</p>
          </div>
          <button type="submit" disabled={pending} className={btnDark}>{pending ? "Importing…" : "Upload FAQs"}</button>
        </form>
        {result.error && <Notice kind="error">{result.error}</Notice>}
        {result.added !== undefined && (
          <div role="status" className="space-y-2 rounded-lg border border-[#e3e3e3] p-4 text-sm">
            <p className="font-semibold">Import complete: {result.added} added · {result.skipped?.length ?? 0} duplicates skipped · {result.invalid?.length ?? 0} invalid rows</p>
            {!!result.skipped?.length && <p>Duplicate Excel rows: {result.skipped.join(", ")}</p>}
            {!!result.invalid?.length && <ul className="max-h-48 list-disc overflow-auto pl-5 text-[#8e1f0b]">{result.invalid.map((message) => <li key={message}>{message}</li>)}</ul>}
          </div>
        )}
      </div>
    </Card>
  );
}
