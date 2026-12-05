import { SearchListing, TagsInput } from "./SearchListing";
import { hasRecordSeo, tagText, recordSeoPath } from "@/lib/seo-fields";
import { SITE_URL, site } from "@/data/site";
import { DateInput } from "./DateInput";
import { SmartIconPicker } from "./SmartIconPicker";
import { iconCollections } from "@/lib/smart-icons";
import type { CollectionConfig, Field } from "@/lib/admin-collections";
import { recoverable, recoveryId } from "@/lib/content-recovery-policy";
import { saveItem, deleteItem } from "@/app/admin/(protected)/content/actions";
import { ImageInput } from "./ImageInput";
import Link from "next/link";
import { SaveForm, RecordSaveButtons } from "./SaveForm";
import { ConfirmButton } from "./ConfirmButton";
import { Card, CardHeader, Notice, PageHeader, btnDanger, btnLight, input } from "./ui";
import { slugify } from "@/lib/slug";
import { servicePath } from "@/lib/service-path";
import { ActivityGalleryUpload } from "./ActivityGalleryUpload";
import { RecordTabs } from './RecordTabs';
import { WordRecordImport } from './WordRecordImport';
import { fieldSection, richCollections, type Section } from '@/lib/admin-editor-layout';
import { canReorder } from "@/lib/content-order-policy";
import { NewRecordSuggestions } from './NewRecordSuggestions';
const label = "mb-1.5 block text-sm font-medium text-[#1a1d21]";
const where: Record<string, { text: string; href: (v: Record<string, unknown>) => string | null }> = {
  activities: { text: "Published activities appear on /activities. Featured published activities also appear on the homepage.", href: (v) => v.published ? `/activities/${String(v.slug)}` : null },
  certifications: { text: "Shown on About and CV unless hidden.", href: (v) => v.hidden ? null : "/about#certifications" },
  activityPhotos: { text: "Only visible on the associated published activity page.", href: () => null },
  posts: { text: "Published articles appear on the blog and the latest three on the homepage. Drafts stay hidden.", href: (v) => (v.published ? `/blog/${String(v.slug ?? "")}` : null) },
  batches: { text: "Legacy batch records. Batch information is no longer displayed on the Training page.", href: () => "/training" },
  courses: { text: "Listed on the Training page.", href: () => "/training" },
  affiliations: { text: "Shown under Professional Affiliations on the homepage. Add a record with the same organization name to replace its built-in entry, upload a logo, or hide it. Additional names are appended.", href: () => "/#affiliations" },
  work: { text: "Projects appear on Work With Me with a case study page. The homepage previews the first three projects not excluded from it.", href: () => "/work-with-me" },
  testimonials: { text: "Shown on the homepage and matching Training / Work With Me page unless hidden. Select Show on Consulting page for relevant client feedback.", href: () => "/" },
  seoFaqs: { text: "Appears only in the private admin FAQ preview, not in public FAQ sections.", href: () => "/faq" },
  faqs: { text: "Each question appears only on the pages you tick under Visibility.", href: () => "/" },
  services: { text: "Cards follow the Consulting / Work With Me checkboxes. Publishing the standalone service page enables its own public URL. Noindex is not a privacy control.", href: () => "/consulting" },
  problems: { text: "Shown in the Problems section on the Home page, in the tab you tick.", href: () => "/" },
};
function FieldInput({ f, id, value, locked, library = false }: { f: Field; id: string; value: unknown; locked: boolean; library?: boolean }) {
  const fid = `${id}-${f.name}`;
  if (f.type === "date" || f.datePicker) return <DateInput id={fid} name={f.name} label={f.label} defaultValue={String(value ?? "")} required={f.required} max={f.max} help={f.help} locked={locked} precision={f.datePicker ?? "day"} iso={f.type === "date"} allowRange={f.allowDateRange} presentAsEmpty={f.presentAsEmpty}/>;
  if (f.type === "image") return <ImageInput library={library} name={f.name} label={f.label} defaultValue={String(value ?? "")} help={f.help} maxChars={f.maxImageChars} maxSide={f.name === "iconUrl" ? 256 : undefined} keepAlpha={f.name === "issuerLogo" || f.name === "iconUrl" || f.name === "logo"} />;
  if (f.type === "select") {const current = value === undefined || value === "" ? f.options?.[0] ?? "" : String(value);return <div><label htmlFor={fid} className={label}>{f.label}{f.required && " *"}</label><select id={fid} name={f.name} defaultValue={current} disabled={locked} required={f.required} className={input}>{(f.options ?? []).map(o=><option key={o} value={o}>{o}</option>)}</select>{locked&&<p className="mt-1.5 text-xs text-[#616161]">Locked to the original submitted value.</p>}{f.help&&<p className="mt-1.5 text-xs text-[#616161]">{f.help}</p>}</div>;}
  return <div><label htmlFor={fid} className={label}>{f.label}{f.required && " *"}</label>{f.type === "textarea" || f.type === "longtext" ? <textarea id={fid} name={f.name} rows={f.type === "longtext" ? 7 : 3} required={f.required} readOnly={locked} defaultValue={String(value ?? "")} maxLength={f.max} className={input}/> : <input id={fid} name={f.name} type={f.type} defaultValue={value === undefined ? "" : String(value)} maxLength={f.max} readOnly={locked} required={f.required && !locked} className={input + (locked ? " bg-[#f6f6f7] text-[#616161]" : "")}/>}{f.help&&<p className="mt-1.5 text-xs text-[#616161]">{f.help}</p>}</div>;
}
export function ItemForm({ collectionKey, cfg, title, id, values, saved, error }: {collectionKey:string;cfg:CollectionConfig;title:string;id?:string;values:Record<string,unknown>;saved?:string;error?:string}) {
  const formId="item-form";
  const recoverableRecord=recoverable(collectionKey)&&recoveryId(id);
  const submittedRating=collectionKey==='testimonials'&&!!id?.startsWith('submission-');
  const another=collectionKey!=='cv';
  const iconContext=iconCollections[collectionKey];
  const isRich=(richCollections as readonly string[]).includes(collectionKey);
  const fields=cfg.fields.filter(f=>!['seoTitle','seoDescription'].includes(f.name)&&(!iconContext||!['iconMode','iconName','iconUrl'].includes(f.name)));
  const by=(s:Section)=>fields.filter(f=>fieldSection(collectionKey,f)===s);
  const info=where[collectionKey];
  const liveHref=collectionKey==='services'?(values.publishDetail===true?servicePath(id,values.slug):null):collectionKey==='work'&&id?`/work-with-me/${id}`:info?info.href(values):null;
  const render=(f:Field)=>f.type==='checkbox'?<label key={f.name} className="flex items-start gap-2 text-sm"><input type="checkbox" name={f.name} defaultChecked={values[f.name]===true} className="mt-0.5 h-4 w-4 shrink-0 accent-[#1a1d21]"/><span>{f.label}{f.help&&<span className="mt-1 block text-xs text-[#616161]">{f.help}</span>}</span></label>:<FieldInput library={['posts','courses','activities','work','services','affiliations','certifications','activityPhotos'].includes(collectionKey)} key={f.name} f={collectionKey==='services'&&f.name==='text'?{...f,label:'Short description'}:f} id={id??'new'} value={collectionKey==='courses'&&f.name==='slug'&&id&&!values.slug?slugify(String(values.title??'')):collectionKey==='services'&&f.name==='text'?(values.text||values.description):values[f.name]} locked={!!id&&(!!f.readonlyOnEdit||(submittedRating&&f.name==='rating'))}/>;
  const icon=iconContext?<SmartIconPicker context={iconContext} initialTitle={String(values.title||values.degree||values.institution||'')} initialSecondary={String(values.category||values.summary||values.text||'')} initialMode={typeof values.iconMode==='string'?values.iconMode:undefined} initialName={typeof values.iconName==='string'?values.iconName:undefined} initialUrl={typeof values.iconUrl==='string'?values.iconUrl:undefined} legacyUrl={collectionKey==='services'&&typeof values.icon==='string'?values.icon:undefined}/>:null;
  const seo=hasRecordSeo(collectionKey)?<SearchListing key={`${collectionKey}:${id??'new'}`} initialTitle={String(values.seoTitle??'')} initialDescription={String(values.seoDescription??'')} fallbackTitle={String(values.title??'')} fallbackDescription={String(values[collectionKey==='posts'?'description':collectionKey==='services'?'text':'summary']??'')} siteName={site.name} siteUrl={SITE_URL} path={recordSeoPath(collectionKey,id,String(values.slug??''),String(values.title??''))} recordKey={collectionKey} id={id} planning={false}/>:null;
  const general=<div className="space-y-5"><Card><CardHeader title="Basic information"/><div className="space-y-5 p-4 sm:p-6">{by('general').map(render)}{collectionKey==='services'&&icon}{info&&!by('visibility').length&&<p className="text-xs text-[#616161]">{info.text}</p>}</div></Card>{!isRich&&by('content').length>0&&<Card><CardHeader title="Content"/><div className="space-y-5 p-4 sm:p-6">{by('content').map(render)}</div></Card>}</div>;
  const visibility=<div className="space-y-4">{by('visibility').length>0&&<Card><CardHeader title="Visibility"/><div className="space-y-3 p-4 sm:p-5">{by('visibility').map(render)}{info&&<p className="border-t pt-3 text-xs leading-relaxed text-[#616161]">{info.text}</p>}</div></Card>}{collectionKey==='pages'&&<Card className="p-4"><Link className="text-sm underline" href="/admin/seo">Manage search engine listings for all website pages</Link></Card>}</div>;
  const appearance=<Card><CardHeader title="Appearance & media"/><div className="space-y-5 p-4 sm:p-6">{collectionKey==='testimonials'&&<p className="text-sm text-[#616161]">Use a square video for consistent cards, or adapt to the original aspect ratio. A video can be used without a written quote.</p>}{by('appearance').map(render)}{collectionKey!=='services'&&icon}</div></Card>;
  const importFields=fields.filter(f=>['text','textarea','longtext'].includes(f.type)&&!f.datePicker&&!f.readonlyOnEdit&&f.max!==undefined).map(f=>({name:f.name,label:f.label,max:f.max!}));
  const content=<div className="space-y-4"><WordRecordImport collection={collectionKey} fields={importFields}/><Card><CardHeader title={collectionKey==='posts'?'Article content':'Page content'}/><div className="space-y-3 p-4 sm:p-6"><p className="text-sm text-[#616161]">Fill only the sections you need. Existing values remain intact when you switch tabs.</p>{by('content').map(f=>f.required||f.name==='overview'?<div key={f.name}>{render(f)}</div>:<details key={f.name} className="rounded-lg border border-[#e5e5e8]"><summary className="cursor-pointer px-4 py-3 text-sm font-medium">{f.label.replace(/ \(optional\)/g,'')}{String(values[f.name]??'').trim()?' · Has content':''}</summary><div className="px-4 pb-4">{render(f)}</div></details>)}</div></Card></div>;
  const advanced=<div className="space-y-4">{by('advanced').length>0&&<Card><CardHeader title="Advanced record settings"/><div className="space-y-5 p-4 sm:p-6">{by('advanced').map(render)}{canReorder(collectionKey)&&<Link href={`/admin/content-tools/${collectionKey}/order`} className="text-sm underline">Manage display order</Link>}</div></Card>}{collectionKey!=='pages'&&<TagsInput initialTags={tagText(values.tags)}/>}</div>;
  const seoPanel=<div className="space-y-4">{seo}{by('seo').length>0&&<Card><CardHeader title="Indexing"/><div className="p-4 sm:p-6">{by('seo').map(render)}</div></Card>}</div>;
  const tabs=[{key:'general',label:'General',body:general},...(isRich?[{key:'content',label:'Content',body:content}]:[]),...(by('appearance').length||(icon&&collectionKey!=='services')?[{key:'appearance',label:'Appearance',body:appearance}]:[]),...(seo||by('seo').length?[{key:'seo',label:'SEO',body:seoPanel}]:[]),...(by('advanced').length||collectionKey!=='pages'?[{key:'advanced',label:'Advanced',body:advanced}]:[])];
  return <>
   <SaveForm id={formId} action={saveItem}>
    <PageHeader title={title} crumb={{label:cfg.label,href:`/admin/content/${collectionKey}`}} actions={<>{liveHref&&<a href={liveHref} target="_blank" rel="noopener noreferrer" className={btnLight}>View on site</a>}</>}/>
    {error&&<Notice kind="error">{error}</Notice>}
    {saved&&<Notice kind="success"><div className="flex flex-wrap items-center justify-between gap-3"><span>{saved==='1'?'Saved successfully.':saved}</span><Link href={`/admin/content/${collectionKey}`} className={btnLight}>View all {cfg.label.toLowerCase()}</Link></div></Notice>}
    <input type="hidden" name="collection" value={collectionKey}/>{id&&<input type="hidden" name="id" value={id}/>}
    <NewRecordSuggestions collection={collectionKey} existing={!!id}/>
    <div className="sticky top-[62px] z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3e3e3] bg-white/95 p-3 shadow-sm backdrop-blur"><p className="text-xs text-[#616161]">Changes across all tabs are saved together.</p><div className="flex flex-wrap items-center gap-2"><Link href={`/admin/content/${collectionKey}`} className={btnLight}>Cancel</Link><RecordSaveButtons another={another}/></div></div>
    <div className={by('visibility').length||collectionKey==='pages'?"grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]":"grid gap-5"}>
     <RecordTabs tabs={tabs}/>{(by('visibility').length>0||collectionKey==='pages')&&<aside className="min-w-0 space-y-4">{visibility}</aside>}
    </div>
   </SaveForm>
   {collectionKey==='activities'&&id&&<ActivityGalleryUpload slug={id}/>}
   {id&&<details className="mt-6 rounded-xl border bg-white"><summary className="cursor-pointer p-4 text-sm font-medium">Record removal</summary><div className="flex flex-wrap items-center justify-between gap-4 border-t p-4"><p className="text-sm text-[#616161]">{recoverableRecord?'Moves this record to private Content recovery. Restore as a draft later.':'This removes it from the site permanently.'}</p><form action={deleteItem}><input type="hidden" name="collection" value={collectionKey}/><input type="hidden" name="id" value={id}/><ConfirmButton message={recoverableRecord?`Move this ${cfg.singular} to Content recovery?`:`Delete this ${cfg.singular} permanently? This cannot be undone.`} className={btnDanger}>{recoverableRecord?'Move to recovery':'Delete'}</ConfirmButton></form></div></details>}
  </>;
}
