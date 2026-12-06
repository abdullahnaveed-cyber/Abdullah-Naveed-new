'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { importServices, type ServiceImportResult } from '@/app/admin/(protected)/content/service-import-actions';
import { MAX_SERVICE_FILE, MAX_SERVICE_ROWS, parseServiceCsv, parseServiceSheet, type ServiceRow, type ServiceImportOptions } from '@/lib/service-bulk-import';
import { Card, CardHeader, Notice, btnDark, input } from './ui';

type Sheet = { sheet: string; data: readonly (readonly unknown[])[] };
const initialOptions: ServiceImportOptions = { publishDetail: false, showWorkWithMe: false, showConsulting: false, allowIndexing: false };
export function ServiceBulkUpload() {
  const router = useRouter();
  const lock = useRef(false);
  const [busy, setBusy] = useState<'reading' | 'saving' | null>(null);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [sheetIndex, setSheetIndex] = useState(0);
  const [rows, setRows] = useState<ServiceRow[]>([]);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ServiceImportResult | null>(null);
  const [options, setOptions] = useState<ServiceImportOptions>(initialOptions);
  function chooseSheet(all: Sheet[], index: number) {
    setSheetIndex(index); setResult(null);
    const parsed = parseServiceSheet(all[index]?.data);
    setRows(parsed.rows); setError(parsed.error ?? '');
  }
  async function load(file?: File) {
    if (lock.current) return;
    setSheets([]); setRows([]); setResult(null); setError(''); setOptions(initialOptions);
    if (!file) return;
    if (!file.size || file.size > MAX_SERVICE_FILE || !/\.(csv|xlsx)$/i.test(file.name)) { setError('Choose a non-empty CSV or XLSX file up to 1 MB.'); return; }
    lock.current = true; setBusy('reading');
    try {
      let all: Sheet[];
      if (/\.csv$/i.test(file.name)) all = [{ sheet: 'CSV', data: parseServiceCsv(await file.text()) }];
      else { const { default: readWorkbook } = await import('read-excel-file/browser'); all = await readWorkbook(file); }
      if (!all.length) throw Error('Empty file');
      setSheets(all);
      const best = all.findIndex(s => !parseServiceSheet(s.data).error);
      chooseSheet(all, best < 0 ? 0 : best);
    } catch { setError('Could not read this file. Use a valid UTF-8 CSV or unencrypted XLSX workbook.'); }
    finally { lock.current = false; setBusy(null); }
  }
  async function save() {
    if (lock.current || !rows.length || result) return;
    lock.current = true; setBusy('saving'); setError('');
    try {
      const saved = await importServices(rows, options);
      if (saved.error) { setError(saved.error); return; }
      if (typeof saved.added !== 'number') throw Error('No confirmation');
      setResult(saved); router.refresh();
    } catch { setError('Import could not be confirmed. Select the file again and retry; existing services are skipped.'); }
    finally { lock.current = false; setBusy(null); }
  }
  return <Card className="mb-6" ><CardHeader title="Bulk upload services" />
    <div id="service-bulk-upload" className="space-y-4 p-5 scroll-mt-24">
      <p className="text-sm text-[#616161]">Upload all your services at once. Excel and CSV columns are mapped automatically. New records are private drafts by default; existing and archived records are never overwritten.</p>
      <label className="block text-sm font-medium" htmlFor="service-file">Excel (.xlsx) or CSV (.csv)</label>
      <input id="service-file" type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className={input} disabled={!!busy} onChange={e => void load(e.currentTarget.files?.[0])}/>
      <p className="text-xs text-[#616161]">Up to {MAX_SERVICE_ROWS} services per file, 1 MB. Required columns: Service and Short description. Optional: URL, Meta title, Meta description, Focus keyword.</p>
      {busy === 'reading' && <p role="status" className="text-sm">Reading file…</p>}
      {sheets.length > 1 && <label className="block text-sm">Worksheet<select className={`${input} mt-1`} disabled={!!busy} value={sheetIndex} onChange={e => chooseSheet(sheets, Number(e.target.value))}>{sheets.map((s,i) => <option key={i} value={i}>{s.sheet}</option>)}</select></label>}
      {rows.length > 0 && <>
        <p className="text-sm font-semibold">{rows.length} valid services ready to import</p>
        <div className="max-h-80 overflow-auto rounded-lg border border-[#e5e5e8]">
          <table className="w-full min-w-[600px] text-left text-sm"><thead className="sticky top-0 bg-[#f6f6f7]"><tr><th className="p-3">Service</th><th className="p-3">URL handle</th><th className="p-3">SEO title</th></tr></thead><tbody>{rows.map(row => <tr key={row.slug} className="border-t border-[#ebebeb]"><td className="p-3 align-top"><p className="font-medium">{row.title}</p><p className="mt-1 text-xs text-[#616161]">{row.text}</p></td><td className="p-3 align-top break-all">{row.slug}</td><td className="p-3 align-top">{row.seoTitle || 'Automatic'}</td></tr>)}</tbody></table>
        </div>
        <p className="text-xs text-[#616161]">The website appends its stable record ID to standalone service URLs. Icons are resolved automatically by the existing icon system.</p>
        <fieldset disabled={!!busy || !!result} className="space-y-2 rounded-lg border border-[#e5e5e8] p-4 text-sm">
          <legend className="px-1 font-semibold">Visibility for new services</legend>
          {([{key:'showWorkWithMe', label:'Show on Work With Me'}, {key:'showConsulting', label:'Show on Consulting'}, {key:'publishDetail', label:'Publish standalone service pages'}] as const).map(({key,label}) => <label key={key} className="flex items-center gap-2"><input type="checkbox" checked={options[key]} onChange={e => {const checked = e.currentTarget.checked; setOptions(old => ({...old, [key]:checked, ...(key === 'publishDetail' && !checked ? {allowIndexing:false}: {})}));}}/>{label}</label>)}
          <label className="flex items-center gap-2"><input type="checkbox" disabled={!options.publishDetail} checked={options.allowIndexing} onChange={e => {const checked=e.currentTarget.checked;setOptions(old=>({...old,allowIndexing:checked}));}}/>Allow search engines to index standalone pages</label>
          <p className="text-xs text-[#616161]">Leave everything unchecked to review privately first.</p>
        </fieldset>
        <button type="button" className={btnDark} disabled={!!busy || !!result} onClick={() => void save()}>{busy === 'saving' ? 'Importing services…' : result ? 'Import complete' : `Import ${rows.length} services`}</button>
      </>}
      {error && <Notice kind="error">{error}</Notice>}
      {result && <Notice kind="success"><p>{result.added} new services imported · {result.skipped?.length ?? 0} existing or archived services skipped.</p>{!!result.skipped?.length && <details className="mt-2"><summary className="cursor-pointer">View skipped services</summary><p>{result.skipped.join(', ')}</p></details>}</Notice>}
    </div>
  </Card>;
}
