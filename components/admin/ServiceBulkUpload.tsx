'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { importServices, type ServiceImportResult } from '@/app/admin/(protected)/content/service-import-actions';
import { MAX_SERVICE_FILE, MAX_SERVICE_ROWS, parseServiceCsv, parseServiceSheet, type ServiceRow, type ServiceImportOptions } from '@/lib/service-bulk-import';
import { Card, CardHeader, Notice, btnDark, input } from './ui';
import { type ImportMode } from '@/lib/bulk-import-policy';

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
  const [mode,setMode]=useState<ImportMode>('update');
  const [confirmReplace,setConfirmReplace]=useState(false);
  function chooseSheet(all: Sheet[], index: number) {
    setSheetIndex(index); setResult(null); setMode('update'); setConfirmReplace(false);
    const parsed = parseServiceSheet(all[index]?.data);
    setRows(parsed.rows); setError(parsed.error ?? '');
  }
  async function load(file?: File) {
    if (lock.current) return;
    setSheets([]); setRows([]); setResult(null); setError(''); setOptions(initialOptions); setMode('update'); setConfirmReplace(false);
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
    if (lock.current || !rows.length || result || (mode==='replace'&&!confirmReplace)) return;
    lock.current = true; setBusy('saving'); setError('');
    try {
      const saved = await importServices(rows, {...options, mode, confirmReplace});
      if (saved.error) { setError(saved.error); return; }
      if (typeof saved.added !== 'number') throw Error('No confirmation');
      setResult(saved); router.refresh();
    } catch { setError('Import could not be confirmed. Select the file again and retry; matching services will be checked again.'); }
    finally { lock.current = false; setBusy(null); }
  }
  return <Card className="mb-6" ><CardHeader title="Bulk upload services" action={<Link className="text-sm font-semibold underline" href="/admin/import-history">Batch history &amp; rollback</Link>} />
    <div id="service-bulk-upload" className="space-y-4 p-5 scroll-mt-24">
      <p className="text-sm text-[#616161]">Upload all your services at once. Excel and CSV columns are mapped automatically. New records are private drafts by default. Matching existing services can be updated; archived records are protected. Changes to existing published services may appear immediately.</p>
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
        <p className="text-xs text-[#616161]">The website appends its stable record ID to standalone service URLs. Existing URLs, icons, images and visibility are preserved. Uploaded URL handles apply to new records only; existing records are matched by title or handle.</p>
        <fieldset disabled={!!busy || !!result} className="space-y-3 rounded-lg border border-[#e5e5e8] p-4 text-sm">
          <legend className="px-1 font-semibold">When matching records already exist</legend>
          <label htmlFor="service-import-mode" className="block font-medium">Import mode</label>
          <select id="service-import-mode" className={input} value={mode} onChange={e=>{setMode(e.currentTarget.value as ImportMode);setConfirmReplace(false);}}>
            <option value="update">Update existing services (recommended)</option>
            <option value="skip">Skip existing services</option>
            <option value="replace">Replace supported spreadsheet content</option>
          </select>
          <p className="text-xs text-[#616161]">{mode==='update'?'Update non-empty spreadsheet fields; blank fields keep existing values.':mode==='skip'?'Only new records will be created.':'Replace all supported text/SEO fields; blank or omitted columns clear their existing values.'} New records are added in every mode. Existing URLs, record IDs, media, custom icons and publication/admission settings are kept. Fields outside the spreadsheet, including rich editor content, are not replaced. Conflicting matches are not changed.</p>
          {mode==='replace'&&<label className="flex items-start gap-2 font-medium text-[#8e1f0b]"><input type="checkbox" checked={confirmReplace} onChange={e=>setConfirmReplace(e.currentTarget.checked)}/>I understand that blank or missing spreadsheet columns can erase supported existing content.</label>}
        </fieldset>
        <fieldset disabled={!!busy || !!result} className="space-y-2 rounded-lg border border-[#e5e5e8] p-4 text-sm">
          <legend className="px-1 font-semibold">Visibility for new services</legend>
          {([{key:'showWorkWithMe', label:'Show on Work With Me'}, {key:'showConsulting', label:'Show on Consulting'}, {key:'publishDetail', label:'Publish standalone service pages'}] as const).map(({key,label}) => <label key={key} className="flex items-center gap-2"><input type="checkbox" checked={options[key]} onChange={e => {const checked = e.currentTarget.checked; setOptions(old => ({...old, [key]:checked, ...(key === 'publishDetail' && !checked ? {allowIndexing:false}: {})}));}}/>{label}</label>)}
          <label className="flex items-center gap-2"><input type="checkbox" disabled={!options.publishDetail} checked={options.allowIndexing} onChange={e => {const checked=e.currentTarget.checked;setOptions(old=>({...old,allowIndexing:checked}));}}/>Allow search engines to index standalone pages</label>
          <p className="text-xs text-[#616161]">Leave everything unchecked to create new private drafts. Existing visibility is unaffected.</p>
        </fieldset>
        <button type="button" className={btnDark} disabled={!!busy || !!result || (mode==='replace'&&!confirmReplace)} onClick={() => void save()}>{busy === 'saving' ? 'Importing services…' : result ? 'Import complete' : `Import ${rows.length} services`}</button>
      </>}
      {error && <Notice kind="error">{error}</Notice>}
      {result && <Notice kind="success"><p>{result.added} new services imported · {result.updated ?? 0} updated · {result.skipped?.length ?? 0} skipped · {result.conflicts?.length ?? 0} conflicts.</p>{!!result.skipped?.length && <details className="mt-2"><summary className="cursor-pointer">View skipped / unchanged services</summary><p>{result.skipped.join(', ')}</p></details>}</Notice>}
      {result && !!result.conflicts?.length && <Notice kind="error"><p>Conflicting matches were not imported. Resolve the titles or URLs and retry.</p><ul className="mt-2 list-disc pl-5">{result.conflicts.map((message,i)=><li key={i}>{message}</li>)}</ul></Notice>}
    </div>
  </Card>;
}
