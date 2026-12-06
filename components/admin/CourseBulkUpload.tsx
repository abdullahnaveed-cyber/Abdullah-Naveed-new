'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { importCourses, type CourseImportResult } from '@/app/admin/(protected)/content/course-import-actions';
import { MAX_COURSE_FILE, MAX_COURSE_ROWS, parseCourseCsv, parseCourseSheet, type CourseRow } from '@/lib/course-bulk-import';
import { Card, CardHeader, Notice, btnDark, input } from './ui';
type Sheet={sheet:string;data:readonly (readonly unknown[])[]};
export function CourseBulkUpload(){
 const router=useRouter(),lock=useRef(false);
 const [busy,setBusy]=useState<'reading'|'saving'|null>(null),[sheets,setSheets]=useState<Sheet[]>([]),[index,setIndex]=useState(0),[rows,setRows]=useState<CourseRow[]>([]),[error,setError]=useState(''),[result,setResult]=useState<CourseImportResult|null>(null),[confirmPublic,setConfirmPublic]=useState(false),[defaultAdmissionOpen,setDefaultAdmissionOpen]=useState(false);
 function choose(all:Sheet[],i:number){setIndex(i);setResult(null);setConfirmPublic(false);setDefaultAdmissionOpen(false);const parsed=parseCourseSheet(all[i]?.data);setRows(parsed.rows);setError(parsed.error??'');}
 async function load(file?:File){
  if(lock.current)return;setSheets([]);setRows([]);setError('');setResult(null);setConfirmPublic(false);setDefaultAdmissionOpen(false);if(!file)return;
  if(!file.size||file.size>MAX_COURSE_FILE||!/\.(csv|xlsx)$/i.test(file.name)){setError('Choose a non-empty CSV or XLSX file up to 1 MB.');return;}
  lock.current=true;setBusy('reading');try{let all:Sheet[];if(/\.csv$/i.test(file.name))all=[{sheet:'CSV',data:parseCourseCsv(await file.text())}];else{const {default:readWorkbook}=await import('read-excel-file/browser');all=await readWorkbook(file);}
   if(!all.length)throw Error('Empty file');setSheets(all);const best=all.findIndex(s=>!parseCourseSheet(s.data).error);choose(all,best<0?0:best);
  }catch{setError('Could not read this file. Choose a valid UTF-8 CSV or unencrypted XLSX workbook.');}finally{lock.current=false;setBusy(null);}
 }
 async function save(){
  if(lock.current||!rows.length||result||!confirmPublic)return;lock.current=true;setBusy('saving');setError('');
  try{const saved=await importCourses(rows,{confirmPublic,defaultAdmissionOpen});if(saved.error){setError(saved.error);return;}if(typeof saved.added!=='number')throw Error('No confirmation');setResult(saved);router.refresh();}
  catch{setError('Import could not be confirmed. Select the file again and retry; existing courses are skipped.');}finally{lock.current=false;setBusy(null);}
 }
 return <Card className="mb-6"><CardHeader title="Bulk upload courses"/><div id="course-bulk-upload" className="space-y-4 p-5 scroll-mt-24">
  <p className="text-sm text-[#616161]">Import courses from one Excel or CSV file. Existing courses are never overwritten. New courses are public after import when the Training page is enabled.</p>
  <label htmlFor="course-file" className="block text-sm font-medium">Excel (.xlsx) or CSV (.csv)</label><input id="course-file" type="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className={input} disabled={!!busy} onChange={e=>void load(e.currentTarget.files?.[0])}/>
  <p className="text-xs text-[#616161]">Up to {MAX_COURSE_ROWS} courses per file, 1 MB. Required: Course name and Short description. Optional: URL, Duration, Overview, Audience, Learning outcomes, Class format, Topics, Meta title, Meta description, Focus keyword, Admission open.</p>
  {busy==='reading'&&<p role="status" className="text-sm">Reading file…</p>}
  {sheets.length>1&&<label className="block text-sm">Worksheet<select className={`${input} mt-1`} disabled={!!busy} value={index} onChange={e=>choose(sheets,Number(e.target.value))}>{sheets.map((s,i)=><option key={i} value={i}>{s.sheet}</option>)}</select></label>}
  {!!rows.length&&<><p className="text-sm font-semibold">{rows.length} valid courses ready to import</p>
   <div className="max-h-96 overflow-auto rounded-lg border border-[#e5e5e8]"><table className="w-full min-w-[760px] text-left text-sm"><thead className="sticky top-0 bg-[#f6f6f7]"><tr><th className="p-3">Course</th><th className="p-3">URL</th><th className="p-3">Duration / format</th><th className="p-3">Admissions</th><th className="p-3">SEO / content</th></tr></thead><tbody>{rows.map(row=><tr key={row.slug} className="border-t border-[#ebebeb]"><td className="p-3 align-top"><p className="font-medium">{row.title}</p><p className="mt-1 text-xs text-[#616161]">{row.summary}</p></td><td className="break-all p-3 align-top">/training/{row.slug}</td><td className="p-3 align-top">{[row.duration,row.delivery].filter(Boolean).join(' · ')||'Not set'}</td><td className="p-3 align-top">{(row.admissionOpen??defaultAdmissionOpen)?'Open':'Closed'}</td><td className="p-3 align-top"><details><summary className="cursor-pointer">Review fields</summary>{(['seoTitle','seoDescription','tags','overview','audience','outcomes','topics'] as const).map(k=><div key={k} className="mt-2 whitespace-pre-wrap break-words"><strong>{k}: </strong>{row[k]||'—'}</div>)}</details></td></tr>)}</tbody></table></div>
   <p className="text-xs text-[#616161]">Icons use the existing automatic icon resolver. Topics stay private in the current course page layout. Images can be added after import.</p>
   <fieldset disabled={!!busy||!!result} className="space-y-3 rounded-lg border border-[#e5e5e8] p-4 text-sm"><legend className="px-1 font-semibold">Publication and admissions</legend><label className="flex items-start gap-2"><input type="checkbox" checked={defaultAdmissionOpen} onChange={e=>setDefaultAdmissionOpen(e.currentTarget.checked)}/>Open admissions for rows with a blank admission status (explicit spreadsheet values take priority).</label><label className="flex items-start gap-2"><input type="checkbox" checked={confirmPublic} onChange={e=>setConfirmPublic(e.currentTarget.checked)}/>I have reviewed the preview and confirm that new courses may be publicly listed.</label></fieldset>
   <button type="button" className={btnDark} disabled={!!busy||!!result||!confirmPublic} onClick={()=>void save()}>{busy==='saving'?'Importing courses…':result?'Import complete':`Import ${rows.length} courses`}</button></>}
  {error&&<Notice kind="error">{error}</Notice>}{result&&<Notice kind="success"><p>{result.added} new courses imported · {result.skipped?.length??0} duplicates skipped.</p>{!!result.skipped?.length&&<details><summary>View skipped courses</summary><p>{result.skipped.join(', ')}</p></details>}</Notice>}
 </div></Card>;
}
