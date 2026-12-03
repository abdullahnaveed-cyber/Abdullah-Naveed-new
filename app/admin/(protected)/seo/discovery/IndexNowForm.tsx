'use client';
import { useState,useTransition,type FormEvent } from 'react';
import { btnDark,input } from '@/components/admin/ui';
import { submitIndexNow } from './actions';
export function IndexNowForm({disabled}:{disabled:boolean}){
  const [pending,startTransition]=useTransition();const [result,setResult]=useState<{ok:boolean;message:string}|null>(null);
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const fd=new FormData(e.currentTarget);setResult(null);startTransition(async()=>{try{setResult(await submitIndexNow(fd));}catch{setResult({ok:false,message:'Submission unavailable. Sign in again and retry.'});}});}
  return <form onSubmit={submit} className="space-y-3" aria-busy={pending}><label className="block text-sm font-medium" htmlFor="changed-urls">Changed public URLs (one per line)</label><textarea id="changed-urls" name="urls" className={input} rows={6} maxLength={30000} required disabled={disabled||pending} placeholder="Enter paths from your current sitemap"/><button className={btnDark} disabled={disabled||pending} type="submit">{pending?'Submitting…':'Notify search engines'}</button>{result&&<p role={result.ok?'status':'alert'} className={`rounded-lg p-3 text-sm ${result.ok?'bg-[#e4f5ea] text-[#005d3b]':'bg-[#fff1f0] text-[#8e1f0b]'}`}>{result.message}</p>}</form>;
}
