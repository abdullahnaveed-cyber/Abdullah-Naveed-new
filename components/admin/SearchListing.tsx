"use client";
import { useEffect, useRef, useState } from 'react';
import { SEO_TITLE_MAX, SEO_DESCRIPTION_MAX, TAG_INPUT_MAX, parseTags, recordSeoPath } from '@/lib/seo-fields';
import { Card, CardHeader, input } from './ui';
const label='mb-1.5 block text-sm font-medium text-[#1a1d21]';

export function SearchListing({initialTitle='',initialDescription='',fallbackTitle='',fallbackDescription='',siteName,siteUrl,path='',recordKey,id,planning=false}:{initialTitle?:string;initialDescription?:string;fallbackTitle?:string;fallbackDescription?:string;siteName:string;siteUrl:string;path?:string;recordKey?:string;id?:string;planning?:boolean}) {
  // null means automatic. An empty stored override retains the existing server contract.
  const [title,setTitle]=useState<string|null>(initialTitle.trim()?initialTitle:null);
  const [description,setDescription]=useState<string|null>(initialDescription.trim()?initialDescription:null);
  const [fallback,setFallback]=useState({title:fallbackTitle,description:fallbackDescription,path,published:false,noindex:false});
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!recordKey)return;
    const form=ref.current?.closest('form');if(!form)return;
    const update=()=>{
      const text=(name:string)=>{const el=form.elements.namedItem(name);return el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement?el.value:'';};
      const checked=(name:string)=>{const el=form.elements.namedItem(name);return el instanceof HTMLInputElement&&el.checked;};
      const t=text('title');
      setFallback({title:t,description:text(recordKey==='posts'?'description':recordKey==='services'?'text':'summary'),path:recordSeoPath(recordKey,id,text('slug'),t),published:checked('publishDetail'),noindex:checked('noindex')});
    };
    update();form.addEventListener('input',update);form.addEventListener('change',update);return()=>{form.removeEventListener('input',update);form.removeEventListener('change',update);};
  },[recordKey,id]);
  const normalized=(value:string)=>value.trim().replace(/\s+/g,' ');
  const baseTitle=normalized(title??'')||fallback.title.trim();
  const effectiveTitle=baseTitle?`${baseTitle} | ${siteName}`:siteName;
  const effectiveDescription=normalized(description??'')||fallback.description.trim();
  const cardOnly=planning||(recordKey==='services'&&!fallback.published);
  return <Card><CardHeader title={planning?'Search engine planning':'Search engine listing'}/><div ref={ref} className="space-y-5 p-4 sm:p-6">
    <p className="text-sm text-[#616161]">Edit how this URL is described to search engines and when shared. These fields do not change visible headings, cards, or page content.</p>
    <div className="rounded-lg border border-[#e3e3e3] bg-[#fafafa] p-4" aria-label="Search result preview" aria-live="polite">
      <p className="mb-3 text-xs font-semibold text-[#616161]">{cardOnly?'Planning preview':'Search result preview'}</p>
      <p className="break-all text-xs text-[#616161]">{fallback.path?`${siteUrl}${fallback.path}`:planning?'No individual URL':'URL will be assigned when saved'}</p>
      <p className="mt-1 break-words text-lg leading-snug text-[#1a0dab] line-clamp-2">{effectiveTitle}</p>
      <p className="mt-1 break-words text-sm text-[#4d5156] line-clamp-3">{effectiveDescription||'Add a description to preview your listing.'}</p>
    </div>
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><label htmlFor="seo-title" className="text-sm font-medium text-[#1a1d21]">Page title</label><label className="flex items-center gap-2 text-xs text-[#616161]"><input type="checkbox" checked={title===null} onChange={e=>setTitle(e.target.checked?null:fallback.title.slice(0,SEO_TITLE_MAX))} className="h-4 w-4 accent-[#303030]"/>Use automatic title</label></div>
      <input id="seo-title" maxLength={SEO_TITLE_MAX} value={title??fallback.title} onChange={e=>setTitle(e.target.value)} onBlur={()=>{if(title!==null&&!title.trim())setTitle(null);}} placeholder={fallback.title||'Default: '+siteName} className={input} aria-describedby="seo-title-help"/>
      <input type="hidden" name="seoTitle" value={title??''}/>
      <p id="seo-title-help" className="mt-1.5 text-xs text-[#616161]">{effectiveTitle.length} characters including site name · Aim for about 50–60. {title===null?'Automatic title is active. Type directly to customize.':'Custom title. Tick Use automatic title to reset.'} The site name is added automatically.</p>
    </div>
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><label htmlFor="seo-description" className="text-sm font-medium text-[#1a1d21]">Meta description</label><label className="flex items-center gap-2 text-xs text-[#616161]"><input type="checkbox" checked={description===null} onChange={e=>setDescription(e.target.checked?null:fallback.description.slice(0,SEO_DESCRIPTION_MAX))} className="h-4 w-4 accent-[#303030]"/>Use automatic description</label></div>
      <textarea id="seo-description" rows={4} maxLength={SEO_DESCRIPTION_MAX} value={description??fallback.description} onChange={e=>setDescription(e.target.value)} onBlur={()=>{if(description!==null&&!description.trim())setDescription(null);}} placeholder="Enter meta description" className={input} aria-describedby="seo-description-help"/>
      <input type="hidden" name="seoDescription" value={description??''}/>
      <p id="seo-description-help" className="mt-1.5 text-xs text-[#616161]">{effectiveDescription.length} characters · Aim for about 150–160. {description===null?'Automatic description is active. Type directly to customize.':'Custom description. Tick Use automatic description to reset.'}</p>
    </div>
    {recordKey==='services'&&<div className="rounded-lg border border-[#e3e3e3] p-3 text-xs text-[#616161]" role="status">{cardOnly?'Standalone service page is not published. SEO edits can be saved, but cannot appear as an individual public search result until you enable Publish standalone service page and save.':fallback.noindex?'Standalone page is set to noindex. Disable noindex and save if you want search engines to consider indexing it.':'Standalone page is enabled. Save to apply SEO changes. Global indexing settings still apply.'} Existing service URLs are preserved.</div>}
    <p className="text-xs text-[#616161]">Save to persist your changes. Preview is approximate; search engines may rewrite titles and snippets.</p>
  </div></Card>;
}
export function TagsInput({initialTags=''}:{initialTags?:string}) {
  const [value,setValue]=useState(initialTags);const tags=parseTags(value);
  return <Card><CardHeader title="Tags"/><div className="space-y-3 p-4 sm:p-5"><label htmlFor="record-tags" className={label}>Organize this record</label><textarea id="record-tags" name="tags" rows={3} className={input} maxLength={TAG_INPUT_MAX} value={value} onChange={e=>setValue(e.target.value)} placeholder="AI marketing, Shopify, Karachi"/><div className="flex flex-wrap gap-1.5">{tags.slice(0,30).map(t=><span key={t} className="max-w-full break-all rounded-md bg-[#ebebeb] px-2 py-1 text-xs">{t}</span>)}</div><p className="text-xs text-[#616161]">Separate tags with commas or new lines. {tags.length}/30 tags, maximum 40 characters each. Tags are for admin search and organization, not public page content or Google ranking keywords.</p></div></Card>;
}
