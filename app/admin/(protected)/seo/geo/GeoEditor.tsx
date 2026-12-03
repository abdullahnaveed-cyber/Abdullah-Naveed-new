'use client';
import {useState,useTransition,type FormEvent} from 'react';
import {btnDark,input,Notice} from '@/components/admin/ui';
import type {GeoContent,GeoKey} from '@/lib/geo-policy';
import {saveGeo} from './actions';
export function GeoEditor({pageKey,content}:{pageKey:GeoKey;content:GeoContent}) {
  const [pending,startTransition]=useTransition(),[error,setError]=useState('');
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const data=new FormData(e.currentTarget);setError('');startTransition(async()=>{const result=await saveGeo(data);if(result?.error)setError(result.error);});}
  return <form onSubmit={submit} aria-busy={pending} className="space-y-5"><input type="hidden" name="pageKey" value={pageKey}/>{error&&<Notice kind="error">{error}</Notice>}
    <label className="block space-y-1 text-sm font-medium">Section heading<input name="heading" className={input} maxLength={120} defaultValue={content.heading}/></label>
    <label className="block space-y-1 text-sm font-medium">Expert summary<textarea name="summary" rows={6} className={input} maxLength={3000} defaultValue={content.summary}/></label>
    <label className="block space-y-1 text-sm font-medium">Key takeaways (one per line)<textarea name="takeaways" rows={5} className={input} maxLength={3000} defaultValue={content.takeaways}/></label>
    <label className="block space-y-1 text-sm font-medium">Public questions &amp; answers<textarea name="answers" rows={8} className={input} maxLength={34000} defaultValue={content.answers}/><span className="block text-xs font-normal text-[#616161]">Write the question on the first line, its answer below, and leave a blank line between pairs. Up to 20 pairs.</span></label>
    <label className="block space-y-1 text-sm font-medium">Supporting references (HTTPS, one per line)<textarea name="references" rows={4} className={input} maxLength={10020} defaultValue={content.references}/></label>
    <label className="flex items-start gap-3 rounded-lg border p-4 text-sm"><input className="mt-1" type="checkbox" name="published" defaultChecked={content.published}/><span><strong>Publish this section on the selected public page</strong><span className="mt-1 block text-xs text-[#616161]">Uncheck to keep the saved content private or remove a previously published section. No private FAQ content is imported.</span></span></label>
    <button className={btnDark} type="submit" disabled={pending}>{pending?'Saving…':'Save content'}</button>
  </form>;
}
