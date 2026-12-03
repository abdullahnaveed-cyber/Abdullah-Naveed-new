'use client';
import {useState} from 'react';
import {getMediaImage,listMedia} from '@/app/admin/(protected)/media/actions';
import {btnLight} from './ui';
export function MediaPicker({onSelect,disabled}:{onSelect:(image:string)=>void;disabled?:boolean}){
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [page,setPage]=useState<Awaited<ReturnType<typeof listMedia>>>({rows:[],next:''});
 async function load(after?:string){setBusy(true);setError('');try{setPage(await listMedia(after));}catch{setError('Could not load the media library.');}finally{setBusy(false);}}
 async function choose(id:string){setBusy(true);setError('');try{const image=await getMediaImage(id);if(!image)throw new Error();onSelect(image);setOpen(false);}catch{setError('Could not use this image. Check its size or try again.');}finally{setBusy(false);}}
 return <div className="mt-2"><button type="button" disabled={disabled||busy} className={btnLight} aria-expanded={open} onClick={()=>{setOpen(!open);if(!open)void load();}}>{open?'Close library':'Choose from media library'}</button>{open&&<div className="mt-2 rounded-lg border p-3"><p className="mb-2 text-xs text-[#616161]">Select a reusable image. A copy is saved with this record.</p>{!page.rows.length&&!busy&&<p className="text-sm">No images on this page. Add images in Media library.</p>}<ul className="divide-y">{page.rows.map(r=><li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span className="min-w-0 break-all text-sm">{r.name}</span><button type="button" disabled={busy} className={btnLight} onClick={()=>void choose(r.id)}>Use image</button></li>)}</ul><div className="mt-2 flex flex-wrap gap-2"><button type="button" className={btnLight} disabled={busy} onClick={()=>void load()}>First page</button>{page.next&&<button type="button" disabled={busy} className={btnLight} onClick={()=>void load(page.next)}>Next</button>}</div>{busy&&<p role="status" className="text-xs">Loading…</p>}{error&&<p role="alert" className="text-xs text-red-700">{error}</p>}</div>}</div>;
}
