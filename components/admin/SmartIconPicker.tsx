"use client";
import { useEffect, useRef, useState } from "react";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { autoIcon, iconNames, isIconName, safeIconUrl, type IconContext, type IconMode, type IconName } from "@/lib/smart-icons";
import { ImageInput } from "./ImageInput";

export function SmartIconPicker({ context, initialTitle, initialSecondary, initialMode, initialName, initialUrl, legacyUrl }: {context:IconContext; initialTitle:string; initialSecondary:string; initialMode?:string; initialName?:string; initialUrl?:string; legacyUrl?:string}) {
  const root=useRef<HTMLDivElement>(null);
  const [title,setTitle]=useState(initialTitle);
  const [secondary,setSecondary]=useState(initialSecondary);
  const [url,setUrl]=useState(initialUrl || "");
  const [mode,setMode]=useState<IconMode>(initialMode === "auto" || initialMode === "manual" || initialMode === "custom" ? initialMode : safeIconUrl(initialUrl) || safeIconUrl(legacyUrl) ? "custom" : "auto");
  const [name,setName]=useState<IconName>(isIconName(initialName) ? initialName : autoIcon(initialTitle,context,initialSecondary));
  const [query,setQuery]=useState("");
  useEffect(()=>{
    const form=root.current?.closest("form");
    if(!form) return;
    const sync=()=>{const fd=new FormData(form); setTitle(String(fd.get(context==="education"?"degree":"title") || fd.get("institution") || "")); setSecondary(String(fd.get("category") || fd.get("summary") || fd.get("text") || ""));};
    form.addEventListener("input",sync); form.addEventListener("change",sync); sync();
    return ()=>{form.removeEventListener("input",sync); form.removeEventListener("change",sync);};
  },[context]);
  const matched=autoIcon(title,context,secondary);
  const results=(Object.keys(iconNames) as IconName[]).filter(k=>k===name || `${k} ${iconNames[k]}`.toLowerCase().includes(query.toLowerCase().trim()));
  return <div ref={root} className="space-y-4 rounded-xl border border-[#e3e3e3] p-4">
    <div><h3 className="font-semibold">Smart icon</h3><p className="mt-1 text-xs text-[#616161]">Rounded interface icons. Automatically matched to the title, or choose your own.</p></div>
    <label className="block text-sm font-medium">Icon mode<select name="iconMode" value={mode} onChange={e=>setMode(e.target.value as IconMode)} className="mt-1 block w-full rounded-lg border border-[#ddd] p-2"><option value="auto">Automatic</option><option value="manual">Choose from library</option><option value="custom">Custom upload</option></select></label>
    <div className="flex min-w-0 items-center gap-3 rounded-lg bg-[#f5f5f5] p-3"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand/10 text-brand"><SmartIcon title={title} secondary={secondary} context={context} fields={{iconMode:mode,iconName:name,iconUrl:url}} legacyUrl={legacyUrl}/></span><div className="min-w-0"><p className="break-words text-sm font-medium">{title || "Icon preview"}</p><p className="text-xs text-[#616161]">{mode==="custom" && (url||legacyUrl) ? "Uploaded icon" : iconNames[mode==="manual"?name:matched]}</p></div></div>
    <input type="hidden" name="iconName" value={name}/>
    {mode==="manual" && <div className="space-y-2"><label className="block text-sm">Search icons<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search e.g. marketing" className="mt-1 block w-full rounded-lg border border-[#ddd] p-2"/></label><div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">{results.map(k=><button key={k} type="button" aria-pressed={name===k} onClick={()=>{setName(k); root.current?.dispatchEvent(new Event("change", {bubbles:true}));}} className={`flex min-w-0 flex-col items-center gap-1 rounded-lg border p-2 text-center text-xs ${name===k?"border-brand bg-brand/10 text-ink":"border-[#ddd]"}`}><SmartIcon title="" fields={{iconMode:"manual",iconName:k}} size={22}/>{iconNames[k]}</button>)}</div></div>}
    <div hidden={mode!=="custom"}><ImageInput name="iconUrl" label="Upload monochrome icon (PNG, SVG or WebP)" defaultValue={initialUrl||""} maxSide={256} maxChars={120000} keepAlpha onValueChange={setUrl}/><p className="mt-2 text-xs text-[#616161]">Use dark artwork on transparent or white background. SVG uploads are rasterized safely; existing custom icons are retained when switching modes.</p></div>
  </div>;
}
