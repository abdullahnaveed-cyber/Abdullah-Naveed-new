'use client';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useState,useTransition} from 'react';
import {pagePath} from '@/lib/dynamic-page-policy';
import {trashPage} from '@/app/admin/(protected)/page-studio/actions';
export function PageRowActions({slug,published,trashed}:{slug:string;published:boolean;trashed:boolean}){const router=useRouter();const [pending,start]=useTransition();const [error,setError]=useState('');return <div><div className="flex flex-wrap gap-3">{!trashed&&<Link className="underline" href={'/admin/pages?edit='+slug}>Edit</Link>}{published&&!trashed&&<a className="underline" href={pagePath(slug)} target="_blank" rel="noreferrer">View</a>}<button disabled={pending} className="underline disabled:opacity-50" onClick={()=>{if(trashed||window.confirm('Move this page to Trash and remove its public version?'))start(async()=>{try{const result=await trashPage(slug,trashed);setError(result.error||'');if(!result.error)router.refresh();}catch{setError('Could not update page.');}});}}>{trashed?'Restore draft':'Trash'}</button></div>{error&&<p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}</div>;}
