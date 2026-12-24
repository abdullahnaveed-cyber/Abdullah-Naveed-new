"use client";
import { useEffect, useId, useRef, useState } from 'react';
import { SEO_TITLE_MAX, SEO_DESCRIPTION_MAX, TAG_INPUT_MAX, parseTags, recordSeoPath } from '@/lib/seo-fields';
import { Card, CardHeader, input } from './ui';
const label='mb-1.5 block text-sm font-medium text-[#1a1d21]';
const normalize=(value:string)=>value.trim().replace(/\s+/g,' ');

export function SearchListing({initialTitle='',initialDescription='',initialOgImage='',fallbackTitle='',fallbackDescription='',siteName,siteUrl,path='',recordKey,id,planning=false}:{initialTitle?:string;initialDescription?:string;initialOgImage?:string;fallbackTitle?:string;fallbackDescription?:string;siteName:string;siteUrl:string;path?:string;recordKey?:string;id?:string;planning?:boolean}) {
  const uid=useId();
  // One visible, named input per field. The browser submits exactly what is typed.
  // Defaults are filled for convenience, but never overwrite manual typing.
  const [title,setTitle]=useState(initialTitle || fallbackTitle.slice(0,SEO_TITLE_MAX));
  const [description,setDescription]=useState(initialDescription || fallbackDescription.slice(0,SEO_DESCRIPTION_MAX));
  const [ogImage,setOgImage]=useState(initialOgImage);
  const titleEdited=useRef(!!initialTitle.trim());
  const descriptionEdited=useRef(!!initialDescription.trim());
  const [fallback,setFallback]=useState({title:fallbackTitle,description:fallbackDescription,path,published:false,noindex:false});
  const ref=useRef<HTMLDivElement>(null);
  const titleRef=useRef<HTMLInputElement>(null);
  const descriptionRef=useRef<HTMLTextAreaElement>(null);
  useEffect(()=>{
    if(!recordKey)return;
    const form=ref.current?.closest('form');if(!form)return;
    const update=(event?:Event)=>{
      // SEO typing must never trigger a default reset, even when the parent form rerenders.
      if(event?.target===titleRef.current||event?.target===descriptionRef.current)return;
      const text=(name:string)=>{const el=form.elements.namedItem(name);return el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement?el.value:'';};
      const checked=(name:string)=>{const el=form.elements.namedItem(name);return el instanceof HTMLInputElement&&el.checked;};
      const t=text('title')||text('name'), d=text(recordKey==='posts'||recordKey==='books'||recordKey==='resources'?'description':recordKey==='services'?'text':recordKey==='testimonials'?'quote':'summary');
      setFallback({title:t,description:d,path:recordSeoPath(recordKey,id,text('slug'),t),published:checked('publishDetail'),noindex:checked('noindex')});
      if(!titleEdited.current)setTitle(t.slice(0,SEO_TITLE_MAX));
      if(!descriptionEdited.current)setDescription(d.slice(0,SEO_DESCRIPTION_MAX));
    };
    update();form.addEventListener('input',update);form.addEventListener('change',update);
    return()=>{form.removeEventListener('input',update);form.removeEventListener('change',update);};
  },[recordKey,id]);
  const baseTitle=normalize(title)||fallback.title.trim();
  const effectiveTitle=baseTitle?`${baseTitle} | ${siteName}`:siteName;
  const effectiveDescription=normalize(description)||fallback.description.trim();
  const cardOnly=planning||(recordKey==='services'&&!fallback.published);
  function reset(which:'title'|'description'){
    // Keep the default as an actual editable value; blank is also valid to restore dynamic fallback on the server.
    if(which==='title'){titleEdited.current=false;setTitle(fallback.title.slice(0,SEO_TITLE_MAX));titleRef.current?.focus();}
    else{descriptionEdited.current=false;setDescription(fallback.description.slice(0,SEO_DESCRIPTION_MAX));descriptionRef.current?.focus();}
    ref.current?.dispatchEvent(new Event('input',{bubbles:true}));
  }
  return <Card><CardHeader title={planning?'Search engine planning':'Search engine listing'}/><div ref={ref} className="space-y-5 p-4 sm:p-6">
    <p className="text-sm text-[#616161]">Customize how this page appears in search results. These fields do not change your visible page heading or content.</p>
    <div className="rounded-lg border border-[#e3e3e3] bg-[#fafafa] p-4" aria-label="Search result preview" aria-live="polite">
      <p className="mb-3 text-xs font-semibold text-[#616161]">{cardOnly?'Planning preview':'Search result preview'}</p>
      <p className="break-all text-xs text-[#616161]">{fallback.path?`${siteUrl}${fallback.path}`:planning?'No individual URL':'URL will be assigned when saved'}</p>
      <p className="mt-1 break-words text-lg leading-snug text-[#1a0dab] line-clamp-2">{effectiveTitle}</p>
      <p className="mt-1 break-words text-sm text-[#4d5156] line-clamp-3">{effectiveDescription||'Add a description to preview your listing.'}</p>
    </div>
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><label htmlFor={`${uid}-title`} className="text-sm font-medium text-[#1a1d21]">Page title</label><button type="button" onClick={()=>reset('title')} className="text-xs font-medium underline underline-offset-2">Use default</button></div>
      <input ref={titleRef} id={`${uid}-title`} type="text" name="seoTitle" maxLength={SEO_TITLE_MAX} value={title} onChange={e=>{titleEdited.current=true;setTitle(e.currentTarget.value);}} placeholder="Enter search engine title" className={input} aria-describedby={`${uid}-title-help`} />
      <p id={`${uid}-title-help`} className="mt-1.5 text-xs text-[#616161]">{effectiveTitle.length} characters including site name · Aim for about 50–60. Edit freely; clear to use the automatic page title. The site name is appended automatically.</p>
    </div>
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><label htmlFor={`${uid}-description`} className="text-sm font-medium text-[#1a1d21]">Meta description</label><button type="button" onClick={()=>reset('description')} className="text-xs font-medium underline underline-offset-2">Use default</button></div>
      <textarea ref={descriptionRef} id={`${uid}-description`} name="seoDescription" rows={4} maxLength={SEO_DESCRIPTION_MAX} value={description} onChange={e=>{descriptionEdited.current=true;setDescription(e.currentTarget.value);}} placeholder="Enter meta description" className={input} aria-describedby={`${uid}-description-help`} />
      <p id={`${uid}-description-help`} className="mt-1.5 text-xs text-[#616161]">{effectiveDescription.length} characters · Aim for about 150–160. Clear to use the automatic description.</p>
    </div>
    {recordKey==='services'&&<div className="rounded-lg border border-[#e3e3e3] p-3 text-xs text-[#616161]" role="status">{cardOnly?'Standalone service page is not published. SEO edits can be saved but will not have an individual public search result until you enable and save the standalone page.':fallback.noindex?'Standalone page is set to noindex. Disable noindex and save if you want search engines to consider indexing it.':'Standalone page is enabled. Save to apply SEO changes. Global indexing settings still apply.'} Existing service URLs are preserved.</div>}
    <div>
      <label htmlFor={`${uid}-og`} className="mb-2 block text-sm font-medium text-[#1a1d21]">Social sharing image URL (optional)</label>
      <input id={`${uid}-og`} type="url" name="ogImage" maxLength={1000} value={ogImage} onChange={e=>setOgImage(e.currentTarget.value)} placeholder="https://…/image.jpg — leave blank for an automatic image" className={input} />
      {ogImage.trim()&&<img src={ogImage.trim()} alt="Sharing image preview" className="mt-2 aspect-[1200/630] w-full max-w-sm rounded-lg border border-[#e3e3e3] object-cover" loading="lazy" />}
      <p className="mt-1.5 text-xs text-[#616161]">This image shows when the page is shared on WhatsApp/Facebook/LinkedIn. Leave it blank and an image is generated automatically from the title.</p>
    </div>
    <p className="text-xs text-[#616161]">Save to persist changes. Search engines may rewrite titles and snippets.</p>
  </div></Card>;
}
export function TagsInput({initialTags=''}:{initialTags?:string}) {
  const [value,setValue]=useState(initialTags);const tags=parseTags(value);
  return <Card><CardHeader title="Tags"/><div className="space-y-3 p-4 sm:p-5"><label htmlFor="record-tags" className={label}>Organize this record</label><textarea id="record-tags" name="tags" rows={3} className={input} maxLength={TAG_INPUT_MAX} value={value} onChange={e=>setValue(e.target.value)} placeholder="AI marketing, Shopify, Karachi"/><div className="flex flex-wrap gap-1.5">{tags.slice(0,30).map(t=><span key={t} className="max-w-full break-all rounded-md bg-[#ebebeb] px-2 py-1 text-xs">{t}</span>)}</div><p className="text-xs text-[#616161]">Separate tags with commas or new lines. {tags.length}/30 tags, maximum 40 characters each. Tags are for admin search and organization, not public page content or Google ranking keywords.</p></div></Card>;
}
