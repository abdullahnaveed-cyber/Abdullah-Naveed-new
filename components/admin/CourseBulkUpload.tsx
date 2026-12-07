'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { importCourses, type CourseImportResult } from '@/app/admin/(protected)/content/course-import-actions';
import { MAX_COURSE_FILE, MAX_COURSE_ROWS, parseCourseCsv, parseCourseSheet, type CourseRow } from '@/lib/course-bulk-import';
import Link from 'next/link';
import { Card, CardHeader, Notice, btnDark, input } from './ui';
import { type ImportMode } from '@/lib/bulk-import-policy';
type Sheet={sheet:string;data:readonly (readonly unknown[])[]};
export function CourseBulkUpload(){
 const router=useRouter(),lock=useRef(false);
 const [busy,setBusy]=useState<'reading'|'saving'|null>(null),[sheets,setSheets]=useState<Sheet[]>([]),[index,setIndex]=useState(0),[rows,setRows]=useState<CourseRow[]>([]),[error,setError]=useState(''),[result,setResult]=useState<CourseImportResult|null>(null),[confirmPublic,setConfirmPublic]=useState(false),[defaultAdmissionOpen,setDefaultAdmissionOpen]=useState(false);
  const [mode,setMode]=useState<ImportMode>('update');
  const [confirmReplace,setConfirmReplace]=useState(false);
  const [createDrafts,setCreateDrafts]=useState(false);
 function choose(all:Sheet[],i:number){setIndex(i);setResult(null);setConfirmPublic(false);setDefaultAdmissionOpen(false);setMode('update');setConfirmReplace(false);setCreateDrafts(false);const parsed=parseCourseSheet(all[i]?.data);setRows(parsed.rows);setError(parsed.error??'');}
 async function load(file?:File){
  if(lock.current)return;setSheets([]);setRows([]);setError('');setResult(null);setConfirmPublic(false);setDefaultAdmissionOpen(false);setMode('update');setConfirmReplace(false);setCreateDrafts(false);if(!file)return;
  if(!file.size||file.size>MAX_COURSE_FILE||!/\.(csv|xlsx)$/i.test(file.name)){setError('Choose a non-empty CSV or XLSX file up to 1 MB.');return;}
  lock.current=true;setBusy('reading');try{let all:Sheet[];if(/\.csv$/i.test(file.name))all=[{sheet:'CSV',data:parseCourseCsv(await file.text())}];else{const {default:readWorkbook}=await import('read-excel-file/browser');all=await readWorkbook(file);}
   if(!all.length)throw Error('Empty file');setSheets(all);const best=all.findIndex(s=>!parseCourseSheet(s.data).error);choose(all,best<0?0:best);
  }catch{setError('Could not read this file. Choose a valid UTF-8 CSV or unencrypted XLSX workbook.');}finally{lock.current=false;setBusy(null);}
 }
 async function save(){
  if(lock.current||!rows.length||result||!confirmPublic||(mode==='replace'&&!confirmReplace))return;lock.current=true;setBusy('saving');setError('');
  try{const saved=await importCourses(rows,{confirmPublic,defaultAdmissionOpen,mode,confirmReplace,createDrafts});if(saved.error){setError(saved.error);return;}if(typeof saved.added!=='number')throw Error('No confirmation');setResult(saved);router.refresh();}
  catch{setError('Import could not be confirmed. Select the file again and retry; matching courses will be checked again.');}finally{lock.current=false;setBusy(null);}
 }
 return <Card className="mb-6"><CardHeader title="Bulk upload courses"/><div id="course-bulk-upload" className="space-y-4 p-5 scroll-mt-24">
  <Link href="/admin/course-visibility" className="inline-flex text-sm font-semibold underline">Manage course visibility &amp; import revisions</Link> <Link href="/admin/import-history" className="ml-3 inline-flex text-sm font-semibold underline">Batch history &amp; rollback</Link>
  <p className="text-sm text-[#616161]">Import courses from one Excel or CSV file. Matching existing courses can be updated. New courses can be imported as drafts. Updates to existing public courses may appear immediately. Previous content is saved before a matched record is updated.</p>
  <label htmlFor="course-file" className="block text-sm font-medium">Excel (.xlsx) or CSV (.csv)</label><input id="course-file" type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className={input} disabled={!!busy} onChange={e=>void load(e.currentTarget.files?.[0])}/>
  <p className="text-xs text-[#616161]">Up to {MAX_COURSE_ROWS} courses per file, 1 MB. Required: Course name and Short description. Optional: URL, Duration, Overview, Audience, Learning outcomes, Class format, Topics, Meta title, Meta description, Focus keyword, Admission open.</p>
  {busy==='reading'&&<p role="status" className="text-sm">Reading file…</p>}
  {sheets.length>1&&<label className="block text-sm">Worksheet<select className={`${input} mt-1`} disabled={!!busy} value={index} onChange={e=>choose(sheets,Number(e.target.value))}>{sheets.map((s,i)=><option key={i} value={i}>{s.sheet}</option>)}</select></label>}
  {!!rows.length&&<><p className="text-sm font-semibold">{rows.length} valid courses ready to import</p>
   <div className="max-h-96 overflow-auto rounded-lg border border-[#e5e5e8]"><table className="w-full min-w-[760px] text-left text-sm"><thead className="sticky top-0 bg-[#f6f6f7]"><tr><th className="p-3">Course</th><th className="p-3">URL</th><th className="p-3">Duration / format</th><th className="p-3">Admissions</th><th className="p-3">SEO / content</th></tr></thead><tbody>{rows.map(row=><tr key={row.slug} className="border-t border-[#ebebeb]"><td className="p-3 align-top"><p className="font-medium">{row.title}</p><p className="mt-1 text-xs text-[#616161]">{row.summary}</p></td><td className="break-all p-3 align-top">/training/{row.slug}</td><td className="p-3 align-top">{[row.duration,row.delivery].filter(Boolean).join(' · ')||'Not set'}</td><td className="p-3 align-top">{(row.admissionOpen??defaultAdmissionOpen)?'Open':'Closed'}</td><td className="p-3 align-top"><details><summary className="cursor-pointer">Review fields</summary>{(['seoTitle','seoDescription','tags','overview','audience','outcomes','topics'] as const).map(k=><div key={k} className="mt-2 whitespace-pre-wrap break-words"><strong>{k}: </strong>{row[k]||'—'}</div>)}</details></td></tr>)}</tbody></table></div>
   <p className="text-xs text-[#616161]">Existing URLs, images, icons and admission status are preserved. Preview URLs and admission settings apply to new records; existing courses are matched by title or URL. Private syllabus topics are excluded from public course data.</p>
        <fieldset disabled={!!busy || !!result} className="space-y-3 rounded-lg border border-[#e5e5e8] p-4 text-sm">
          <legend className="px-1 font-semibold">When matching records already exist</legend>
          <label htmlFor="course-import-mode" className="block font-medium">Import mode</label>
          <select id="course-import-mode" className={input} value={mode} onChange={e=>{setMode(e.currentTarget.value as ImportMode);setConfirmReplace(false);}}>
            <option value="update">Update existing courses (recommended)</option>
            <option value="skip">Skip existing courses</option>
            <option value="replace">Replace supported spreadsheet content</option>
          </select>
          <p className="text-xs text-[#616161]">{mode==='update'?'Update non-empty spreadsheet fields; blank fields keep existing values.':mode==='skip'?'Only new records will be created.':'Replace all supported text/SEO fields; blank or omitted columns clear their existing values.'} New records are added in every mode. Existing URLs, record IDs, media, custom icons and publication/admission settings are kept. Fields outside the spreadsheet, including rich editor content, are not replaced. Conflicting matches are not changed.</p>
          {mode==='replace'&&<label className="flex items-start gap-2 font-medium text-[#8e1f0b]"><input type="checkbox" checked={confirmReplace} onChange={e=>setConfirmReplace(e.currentTarget.checked)}/>I understand that blank or missing spreadsheet columns can erase supported existing content.</label>}
        </fieldset>
   <fieldset disabled={!!busy||!!result} className="space-y-3 rounded-lg border border-[#e5e5e8] p-4 text-sm"><legend className="px-1 font-semibold">Publication and admissions</legend><label className="flex items-start gap-2"><input type="checkbox" checked={createDrafts} onChange={e=>setCreateDrafts(e.currentTarget.checked)}/>Create new courses as private drafts (existing visibility stays unchanged).</label><label className="flex items-start gap-2"><input type="checkbox" checked={defaultAdmissionOpen} onChange={e=>setDefaultAdmissionOpen(e.currentTarget.checked)}/>Open admissions for rows with a blank admission status (explicit spreadsheet values take priority for new courses only).</label><label className="flex items-start gap-2"><input type="checkbox" checked={confirmPublic} onChange={e=>setConfirmPublic(e.currentTarget.checked)}/>I have reviewed the preview and confirm the selected publication settings and changes to existing courses.</label></fieldset>
   <button type="button" className={btnDark} disabled={!!busy||!!result||!confirmPublic||(mode==='replace'&&!confirmReplace)} onClick={()=>void save()}>{busy==='saving'?'Importing courses…':result?'Import complete':`Import ${rows.length} courses`}</button></>}
  {error&&<Notice kind="error">{error}</Notice>}{result&&<Notice kind="success"><p>{result.added} new courses imported · {result.updated??0} updated · {result.skipped?.length??0} skipped · {result.conflicts?.length??0} conflicts.</p>{!!result.skipped?.length&&<details><summary>View skipped / unchanged courses</summary><p>{result.skipped.join(', ')}</p></details>}</Notice>}
  {result && !!result.conflicts?.length && <Notice kind="error"><p>Conflicting matches were not imported. Resolve the titles or URLs and retry.</p><ul className="mt-2 list-disc pl-5">{result.conflicts.map((message,i)=><li key={i}>{message}</li>)}</ul></Notice>}
 </div></Card>;
}
