"use client";
import { useMemo, useState, type ReactNode } from "react";
import { Search, ChevronLeft, ChevronRight } from "@/components/icons/FilledIcons";
import {listCsv} from "@/lib/content-list-export";
import { btnLight } from "./ui";
import { bulkHidePatch } from "@/lib/content-bulk-policy";
import { hideSelectedContent } from "@/app/admin/(protected)/content/bulk-actions";
export type ContentRow = { id: string; title: string; meta: string; status: string; rating?: number | null; tags?: string[]; detail: ReactNode };
export function ContentList({ rows, singular, collection }: { rows: ContentRow[]; singular: string; collection: string }) {
  const [query,setQuery]=useState("");
  const [status,setStatus]=useState("All");
  const [rating,setRating]=useState("all");
  const [tag,setTag]=useState("");
  const [sort,setSort]=useState("default");
  const [page,setPage]=useState(1);
  const [selected,setSelected]=useState<string[]>([]);
  const statuses=Array.from(new Set(rows.map(r=>r.status).filter(Boolean)));
  const tags=Array.from(new Map(rows.flatMap(r=>(r.tags||[]).map(t=>[t.toLowerCase(),t] as const))).values()).sort((a,b)=>a.localeCompare(b));
  const filtered=useMemo(()=>{
    const q=query.trim().toLowerCase();
    const result=rows.filter(r=>(status==="All"||r.status===status)&&(rating==="all"||(rating==="unrated"?r.rating==null:String(r.rating)===rating))&&(!tag||(r.tags||[]).some(t=>t.toLowerCase()===tag.toLowerCase()))&&`${r.title} ${r.meta} ${(r.tags||[]).join(" ")}`.toLowerCase().includes(q));
    if(sort!=="default") result.sort((a,b)=>a.title.localeCompare(b.title)*(sort==="asc"?1:-1));
    return result;
  },[rows,query,status,sort,tag,rating]);
  const size=15, pages=Math.max(1,Math.ceil(filtered.length/size)), current=Math.min(page,pages);
  const visible=filtered.slice((current-1)*size,current*size);
  const canHide=!!bulkHidePatch(collection);
  const chosen=visible.filter(r=>selected.includes(r.id));
  function exportList(){const url=URL.createObjectURL(new Blob([listCsv(filtered)],{type:"text/csv;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download=`${collection}-list.csv`;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  return <div>
    <div className="admin-record-filters flex flex-wrap items-center gap-2 border-b border-[#e3e3e3] p-3 sm:p-4">
      <label className="flex min-w-[130px] flex-1 items-center focus-within:ring-2 focus-within:ring-[#005bd3]/30 gap-2 rounded-lg border border-[#c9cccf] bg-white px-3 py-2"><Search size={14} className="shrink-0 text-[#616161]"/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1);setSelected([])}} placeholder={`Search ${singular}s…`} aria-label="Search records" className="w-full min-w-0 bg-transparent text-sm outline-none"/></label>
      {statuses.length>0 && <select aria-label="Filter status" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);setSelected([])}} className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"><option value="All">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select>}
      {tags.length>0 && <select aria-label="Filter by tag" value={tag} onChange={e=>{setTag(e.target.value);setPage(1);setSelected([])}} className="max-w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"><option value="">All tags</option>{tags.map(t=><option key={t}>{t}</option>)}</select>}
      {collection==="testimonials"&&<select aria-label="Filter by rating" value={rating} onChange={e=>{setRating(e.target.value);setPage(1);setSelected([])}} className="rounded-lg border bg-white px-3 py-2 text-sm"><option value="all">All ratings</option>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} / 5</option>)}<option value="unrated">Not rated</option></select>}
      <select aria-label="Sort records" value={sort} onChange={e=>{setSort(e.target.value);setPage(1);setSelected([])}} className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"><option value="default">Default order</option><option value="asc">Name A–Z</option><option value="desc">Name Z–A</option></select>
      <button type="button" disabled={!filtered.length} className={btnLight} onClick={exportList}>Export filtered list CSV</button>
    </div>
    {canHide && <form action={hideSelectedContent} className="flex flex-wrap items-center gap-3 border-b border-[#e3e3e3] px-4 py-3" onSubmit={e=>{if(!window.confirm(`Hide or unpublish ${chosen.length} selected records?`))e.preventDefault()}}>
      <input type="hidden" name="collection" value={collection}/>
      {chosen.map(r=><input key={r.id} type="hidden" name="selected" value={r.id}/>)}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={visible.length>0&&chosen.length===visible.length} onChange={e=>setSelected(e.target.checked?visible.map(r=>r.id):[])}/> Select this page</label>
      <span className="text-xs text-[#616161]" role="status">{chosen.length} selected</span>
      <button disabled={!chosen.length} className={btnLight}>Hide / unpublish selected</button>
    </form>}
    <div className="flex items-center justify-between border-b bg-[#f7f7f7] px-4 py-2 text-xs font-semibold text-[#616161]"><span>Record</span><span>Status / details</span></div>
    {filtered.length ? <ul className="divide-y divide-[#ebebeb]">{visible.map(r=><li key={r.id} className="flex items-center">{canHide&&<label className="shrink-0 pl-4"><input aria-label={`Select ${r.title}`} type="checkbox" checked={selected.includes(r.id)} onChange={e=>setSelected(old=>e.target.checked?[...new Set([...old,r.id])]:old.filter(id=>id!==r.id))}/></label>}<div className="min-w-0 flex-1">{r.detail}</div></li>)}</ul> : <div className="p-5 text-center sm:p-8"><Search size={24} className="mx-auto mb-3 text-[#777]"/><p className="font-medium">No matching records</p><p className="mt-1 text-sm text-[#616161]">Try a different search or reset filters.</p><button type="button" onClick={()=>{setQuery("");setStatus("All");setRating("all");setTag("");setPage(1);setSelected([])}} className={`${btnLight} mt-3`}>Clear filters</button></div>}
    <div className="flex flex-wrap items-center justify-between gap-3 border-t p-3 text-xs text-[#616161] sm:px-4"><span role="status">{filtered.length ? `${(current-1)*size+1}–${Math.min(current*size,filtered.length)} of ${filtered.length}` : "0 records"}</span><div className="flex items-center gap-2"><button type="button" aria-label="Previous page" disabled={current===1} onClick={()=>{setSelected([]);setPage(current-1)}} className={btnLight}><ChevronLeft size={12}/></button><span>{current} / {pages}</span><button type="button" aria-label="Next page" disabled={current===pages} onClick={()=>{setSelected([]);setPage(current+1)}} className={btnLight}><ChevronRight size={12}/></button></div></div>
  </div>;
}
