"use client";
import { useMemo, useState, type ReactNode } from "react";
import { Search, ChevronLeft, ChevronRight } from "@/components/icons/FilledIcons";
import { btnLight } from "./ui";
export type ContentRow = { id: string; title: string; meta: string; status: string; tags?: string[]; detail: ReactNode };
export function ContentList({ rows, singular }: { rows: ContentRow[]; singular: string }) {
  const [query,setQuery]=useState("");
  const [status,setStatus]=useState("All");
  const [tag,setTag]=useState("");
  const [sort,setSort]=useState("default");
  const [page,setPage]=useState(1);
  const statuses=Array.from(new Set(rows.map(r=>r.status).filter(Boolean)));
  const tags=Array.from(new Map(rows.flatMap(r=>(r.tags||[]).map(t=>[t.toLowerCase(),t] as const))).values()).sort((a,b)=>a.localeCompare(b));
  const filtered=useMemo(()=>{
    const q=query.trim().toLowerCase();
    const result=rows.filter(r=>(status==="All"||r.status===status)&&(!tag||(r.tags||[]).some(t=>t.toLowerCase()===tag.toLowerCase()))&&`${r.title} ${r.meta} ${(r.tags||[]).join(" ")}`.toLowerCase().includes(q));
    if(sort!=="default") result.sort((a,b)=>a.title.localeCompare(b.title)*(sort==="asc"?1:-1));
    return result;
  },[rows,query,status,sort,tag]);
  const size=15, pages=Math.max(1,Math.ceil(filtered.length/size)), current=Math.min(page,pages);
  return <div>
    <div className="admin-record-filters flex flex-wrap items-center gap-2 border-b border-[#e3e3e3] p-3 sm:p-4">
      <label className="flex min-w-[130px] flex-1 items-center focus-within:ring-2 focus-within:ring-[#005bd3]/30 gap-2 rounded-lg border border-[#c9cccf] bg-white px-3 py-2"><Search size={14} className="shrink-0 text-[#616161]"/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder={`Search ${singular}s…`} aria-label="Search records" className="w-full min-w-0 bg-transparent text-sm outline-none"/></label>
      {statuses.length>0 && <select aria-label="Filter status" value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}} className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"><option value="All">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select>}
      {tags.length>0 && <select aria-label="Filter by tag" value={tag} onChange={e=>{setTag(e.target.value);setPage(1)}} className="max-w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"><option value="">All tags</option>{tags.map(t=><option key={t}>{t}</option>)}</select>}
      <select aria-label="Sort records" value={sort} onChange={e=>{setSort(e.target.value);setPage(1)}} className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"><option value="default">Default order</option><option value="asc">Name A–Z</option><option value="desc">Name Z–A</option></select>
    </div>
    <div className="flex items-center justify-between border-b bg-[#f7f7f7] px-4 py-2 text-xs font-semibold text-[#616161]"><span>Record</span><span>Status / details</span></div>
    {filtered.length ? <ul className="divide-y divide-[#ebebeb]">{filtered.slice((current-1)*size,current*size).map(r=><li key={r.id}>{r.detail}</li>)}</ul> : <div className="p-5 text-center sm:p-8"><Search size={24} className="mx-auto mb-3 text-[#777]"/><p className="font-medium">No matching records</p><p className="mt-1 text-sm text-[#616161]">Try a different search or reset filters.</p><button type="button" onClick={()=>{setQuery("");setStatus("All");setTag("");setPage(1)}} className={`${btnLight} mt-3`}>Clear filters</button></div>}
    <div className="flex flex-wrap items-center justify-between gap-3 border-t p-3 text-xs text-[#616161] sm:px-4"><span role="status">{filtered.length ? `${(current-1)*size+1}–${Math.min(current*size,filtered.length)} of ${filtered.length}` : "0 records"}</span><div className="flex items-center gap-2"><button type="button" aria-label="Previous page" disabled={current===1} onClick={()=>setPage(current-1)} className={btnLight}><ChevronLeft size={12}/></button><span>{current} / {pages}</span><button type="button" aria-label="Next page" disabled={current===pages} onClick={()=>setPage(current+1)} className={btnLight}><ChevronRight size={12}/></button></div></div>
  </div>;
}
