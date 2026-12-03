"use client";
import { useEffect, useRef, useState } from 'react';
import { SEO_TITLE_MAX, SEO_DESCRIPTION_MAX, TAG_INPUT_MAX, parseTags, recordSeoPath } from '@/lib/seo-fields';
import { Card, CardHeader, input } from './ui';
const label='mb-1.5 block text-sm font-medium text-[#1a1d21]';
export function SearchListing({initialTitle='',initialDescription='',fallbackTitle='',fallbackDescription='',siteName,siteUrl,path='',recordKey,id,planning=false}:{initialTitle?:string;initialDescription?:string;fallbackTitle?:string;fallbackDescription?:string;siteName:string;siteUrl:string;path?:string;recordKey?:string;id?:string;planning?:boolean}) {
  const [title,setTitle]=useState(initialTitle),[description,setDescription]=useState(initialDescription);
  const [fallback,setFallback]=useState({title:fallbackTitle,description:fallbackDescription,path});
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!recordKey)return;
    const form=ref.current?.closest('form');if(!form)return;
    const update=()=>{const text=(name:string)=>{const el=form.elements.namedItem(name);return el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement?el.value:'';};const t=text('title');setFallback({title:t,description:text(recordKey==='posts'?'description':recordKey==='services'?'text':'summary'),path:recordSeoPath(recordKey,id,text('slug'),t)});};
    update();form.addEventListener('input',update);form.addEventListener('change',update);return()=>{form.removeEventListener('input',update);form.removeEventListener('change',update);};
  },[recordKey,id]);
  const effectiveTitle=(title.trim()||fallback.title)?`${title.trim()||fallback.title} | ${siteName}`:siteName;
  const effectiveDescription=description.trim()||fallback.description;
  return <Card><CardHeader title={planning?'Search engine planning':'Search engine listing'}/><div ref={ref} className="space-y-5 p-4 sm:p-6">
    <p className="text-sm text-[#616161]">{planning?'This service is a card, not a standalone page. These fields are saved for planning only. Edit Consulting or Work With Me in Search engine listings to change their live metadata.':'Edit how this URL is described to search engines and when shared. These fields do not change visible headings, cards, or page content.'}</p>
    <div className="rounded-lg border border-[#e3e3e3] bg-[#fafafa] p-4" aria-label="Search result preview">
      <p className="mb-3 text-xs font-semibold text-[#616161]">{planning?'Planning preview':'Search result preview'}</p>
      <p className="break-all text-xs text-[#616161]">{fallback.path?`${siteUrl}${fallback.path}`:planning?'No individual URL':'URL will be assigned when saved'}</p>
      <p className="mt-1 break-words text-lg leading-snug text-[#1a0dab] line-clamp-2">{effectiveTitle}</p>
      <p className="mt-1 break-words text-sm text-[#4d5156] line-clamp-3">{effectiveDescription||'Add a description to preview your listing.'}</p>
    </div>
    <div><label htmlFor="seo-title" className={label}>Page title</label><input id="seo-title" name="seoTitle" maxLength={SEO_TITLE_MAX} value={title} onChange={e=>setTitle(e.target.value)} placeholder={fallback.title||'Default page title'} className={input}/><p className="mt-1.5 text-xs text-[#616161]">{effectiveTitle.length} characters including site name · Aim for about 50–60. Leave empty to use the default.</p></div>
    <div><label htmlFor="seo-description" className={label}>Meta description</label><textarea id="seo-description" name="seoDescription" rows={4} maxLength={SEO_DESCRIPTION_MAX} value={description} onChange={e=>setDescription(e.target.value)} placeholder={fallback.description||'Default page description'} className={input}/><p className="mt-1.5 text-xs text-[#616161]">{effectiveDescription.length} characters · Aim for about 150–160. Leave empty to use the default.</p></div>
    {recordKey==='services' && <p className="text-xs text-[#616161]">The metadata applies to the standalone service page only when published. The stable ID keeps old service links working. Use Visibility to publish or noindex the page.</p>}
    <p className="text-xs text-[#616161]">{planning?'No live search metadata is generated for this service.':'Preview is approximate. Search engines can rewrite titles and snippets. The existing URL and canonical rules are unchanged.'}</p>
  </div></Card>;
}
export function TagsInput({initialTags=''}:{initialTags?:string}) {
  const [value,setValue]=useState(initialTags);const tags=parseTags(value);
  return <Card><CardHeader title="Tags"/><div className="space-y-3 p-4 sm:p-5"><label htmlFor="record-tags" className={label}>Organize this record</label><textarea id="record-tags" name="tags" rows={3} className={input} maxLength={TAG_INPUT_MAX} value={value} onChange={e=>setValue(e.target.value)} placeholder="AI marketing, Shopify, Karachi"/><div className="flex flex-wrap gap-1.5">{tags.slice(0,30).map(t=><span key={t} className="max-w-full break-all rounded-md bg-[#ebebeb] px-2 py-1 text-xs">{t}</span>)}</div><p className="text-xs text-[#616161]">Separate tags with commas or new lines. {tags.length}/30 tags, maximum 40 characters each. Tags are for admin search and organization, not public page content or Google ranking keywords.</p></div></Card>;
}
