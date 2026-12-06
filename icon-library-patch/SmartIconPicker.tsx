"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { autoIcon, iconNames, isManualIconName, manualIconOptions, safeIconUrl, type IconContext, type IconMode } from "@/lib/smart-icons";
import { LIBRARY_NAMES } from "@/lib/icon-studio-policy";
import { ImageInput } from "./ImageInput";

const PAGE_SIZE=60;
const labelFor=(key:string)=>key.startsWith('solar:')?key.slice(6).replace(/-/g,' '):iconNames[key as keyof typeof iconNames]??key;
const aliases:Record<string,string>={magnifer:'search seo magnifier',case:'business consulting briefcase',bag:'shopping ecommerce', 'smart-speaker':'ai artificial intelligence robot', 'graph-up':'analytics growth marketing', 'square-academic-cap':'education graduation',gallery:'photo image photography',camera:'photo photography',stars:'ai generative sparkles',palette:'graphic design creative',global:'website international web',routing:'automation workflow', 'clapperboard':'video animation',letter:'email mail',code:'web development programming',target:'brand strategy marketing'};
export function SmartIconPicker({ context, initialTitle, initialSecondary, initialMode, initialName, initialUrl, legacyUrl }: {context:IconContext; initialTitle:string; initialSecondary:string; initialMode?:string; initialName?:string; initialUrl?:string; legacyUrl?:string}) {
  const root=useRef<HTMLDivElement>(null);
  const [title,setTitle]=useState(initialTitle),[secondary,setSecondary]=useState(initialSecondary),[url,setUrl]=useState(initialUrl||'');
  const [mode,setMode]=useState<IconMode>(initialMode==='auto'||initialMode==='manual'||initialMode==='custom'?initialMode:safeIconUrl(initialUrl)||safeIconUrl(legacyUrl)?'custom':'auto');
  const [name,setName]=useState<string>(isManualIconName(initialName)?initialName:autoIcon(initialTitle,context,initialSecondary));
  const [query,setQuery]=useState(''),[filter,setFilter]=useState<'all'|'smart'|'solar'>('all'),[page,setPage]=useState(0);
  useEffect(()=>{
    const form=root.current?.closest('form');if(!form)return;
    const sync=()=>{const fd=new FormData(form);setTitle(String(fd.get(context==='education'?'degree':'title')||fd.get('institution')||''));setSecondary(String(fd.get('category')||fd.get('summary')||fd.get('text')||''));};
    form.addEventListener('input',sync);form.addEventListener('change',sync);sync();return()=>{form.removeEventListener('input',sync);form.removeEventListener('change',sync);};
  },[context]);
  const matched=autoIcon(title,context,secondary);
  const results=useMemo(()=>{const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);return manualIconOptions.filter(k=>{const solar=k.startsWith('solar:');if(filter==='smart'&&solar||filter==='solar'&&!solar)return false;const haystack=`${k} ${labelFor(k)} ${aliases[k.slice(6)]??''}`.toLowerCase();return terms.every(t=>haystack.includes(t));});},[query,filter]);
  const pages=Math.max(1,Math.ceil(results.length/PAGE_SIZE)),current=Math.min(page,pages-1),visible=results.slice(current*PAGE_SIZE,(current+1)*PAGE_SIZE);
  const choose=(k:string)=>{setName(k);root.current?.dispatchEvent(new Event('change',{bubbles:true}));};
  return <div ref={root} className="space-y-4 rounded-xl border border-[#e3e3e3] p-4">
    <div><h3 className="font-semibold">Smart icon</h3><p className="mt-1 text-xs text-[#616161]">Automatic matching, local Solar library or your own artwork. Icons inherit the Icon Studio appearance.</p></div>
    <label className="block text-sm font-medium">Icon mode<select name="iconMode" value={mode} onChange={e=>setMode(e.target.value as IconMode)} className="mt-1 block w-full rounded-lg border border-[#ddd] p-2"><option value="auto">Automatic</option><option value="manual">Choose from library</option><option value="custom">Custom upload</option></select></label>
    <div className="flex min-w-0 items-center gap-3 rounded-lg bg-[#f5f5f5] p-3"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand/10 text-brand"><SmartIcon title={title} secondary={secondary} context={context} fields={{iconMode:mode,iconName:name,iconUrl:url}} legacyUrl={legacyUrl}/></span><div className="min-w-0"><p className="break-words text-sm font-medium">{title||'Icon preview'}</p><p className="text-xs capitalize text-[#616161]">{mode==='custom'&&(url||legacyUrl)?'Uploaded icon':labelFor(mode==='manual'?name:matched)}</p></div></div>
    <input type="hidden" name="iconName" value={name}/>
    {mode==='manual'&&<div className="space-y-3"><label className="block text-sm">Search icons<input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} placeholder="Search e.g. camera, marketing, shopping" className="mt-1 block w-full rounded-lg border border-[#ddd] p-2"/></label>
      <div className="flex flex-wrap gap-2" aria-label="Icon library filter">{(['all','smart','solar'] as const).map(f=><button key={f} type="button" aria-pressed={filter===f} onClick={()=>{setFilter(f);setPage(0);}} className={`rounded-lg border px-3 py-2 text-xs font-medium ${filter===f?'border-brand bg-brand/10':'border-[#ddd]'}`}>{f==='all'?'All icons':f==='smart'?'Smart categories':'Solar library'}</button>)}</div>
      <p className="text-xs text-[#616161]" role="status">{results.length.toLocaleString()} matches · {LIBRARY_NAMES.length.toLocaleString()} local Solar designs</p>
      <div className="grid max-h-[420px] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">{visible.map(k=><button key={k} type="button" aria-pressed={name===k} title={labelFor(k)} onClick={()=>choose(k)} className={`flex min-w-0 flex-col items-center gap-2 rounded-lg border p-3 text-center text-xs capitalize ${name===k?'border-brand bg-brand/10 text-ink':'border-[#ddd] hover:bg-[#f6f6f7]'}`}><SmartIcon title="" fields={{iconMode:'manual',iconName:k}} size={26}/><span className="break-words">{labelFor(k)}</span></button>)}</div>
      {!results.length&&<p className="rounded-lg bg-[#f5f5f5] p-3 text-sm">No icons match. Try another search.</p>}
      {pages>1&&<div className="flex flex-wrap items-center justify-between gap-2 text-xs"><button type="button" disabled={current===0} onClick={()=>setPage(current-1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Previous</button><span>Page {current+1} of {pages}</span><button type="button" disabled={current+1>=pages} onClick={()=>setPage(current+1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Next</button></div>}
    </div>}
    <div hidden={mode!=='custom'}><ImageInput name="iconUrl" label="Upload monochrome icon (PNG, SVG or WebP)" defaultValue={initialUrl||''} maxSide={256} maxChars={120000} keepAlpha onValueChange={setUrl}/><p className="mt-2 text-xs text-[#616161]">Use dark artwork on transparent or white background. SVG uploads are rasterized safely; existing custom icons are retained when switching modes.</p></div>
  </div>;
}
