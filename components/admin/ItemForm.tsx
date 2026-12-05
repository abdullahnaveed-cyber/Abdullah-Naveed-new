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

const label = "mb-1.5 block text-sm font-medium text-[#1a1d21]";

// Where each collection shows on the public site. Used for the "Where it appears" card.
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
  services: { text: "Cards follow the Consulting / Work With Me checkboxes. Publish standalone service page enables its own public URL; noindex does not make a page private.", href: () => "/consulting" },
  problems: { text: "Shown in the Problems section on the Home page, in the tab you tick.", href: () => "/" },
};

function FieldInput({ f, id, value, locked, library = false }: { f: Field; id: string; value: unknown; locked: boolean; library?: boolean }) {
  const fid = `${id}-${f.name}`;
  if (f.type === "date" || f.datePicker) {
    return <DateInput id={fid} name={f.name} label={f.label} defaultValue={String(value ?? "")} required={f.required} max={f.max} help={f.help} locked={locked} precision={f.datePicker ?? "day"} iso={f.type === "date"} allowRange={f.allowDateRange} presentAsEmpty={f.presentAsEmpty}/>;
  }
  if (f.type === "image") {
    return <ImageInput library={library} name={f.name} label={f.label} defaultValue={String(value ?? "")} help={f.help} maxChars={f.maxImageChars} maxSide={f.name === "iconUrl" ? 256 : undefined} keepAlpha={f.name === "issuerLogo" || f.name === "iconUrl" || f.name === "logo"} />;
  }
  if (f.type === "select") {
    const current = value === undefined || value === "" ? f.options?.[0] ?? "" : String(value);
    return (
      <div>
        <label htmlFor={fid} className={label}>{f.label}{f.required && " *"}</label>
        <select id={fid} name={f.name} defaultValue={current} disabled={locked} required={f.required} className={input}>
          {(f.options ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        {locked && <p className="mt-1.5 text-xs text-[#616161]">Locked to the original submitted value.</p>}{f.help && <p className="mt-1.5 text-xs text-[#616161]">{f.help}</p>}
      </div>
    );
  }
  return (
    <div>
      <label htmlFor={fid} className={label}>{f.label}{f.required && " *"}</label>
      {f.type === "textarea" || f.type === "longtext" ? (
        <textarea id={fid} name={f.name} rows={f.type === "longtext" ? 16 : 3} required={f.required} defaultValue={String(value ?? "")} maxLength={f.max} className={input} />
      ) : (
        <input
          id={fid}
          name={f.name}
          type={f.type}
          defaultValue={value === undefined ? "" : String(value)}
          maxLength={f.max}
          readOnly={locked}
          required={f.required && !locked}
          className={input + (locked ? " bg-[#f6f6f7] text-[#616161]" : "")}
        />
      )}
      {f.help && <p className="mt-1.5 text-xs text-[#616161]">{f.help}</p>}
    </div>
  );
}

export function ItemForm({ collectionKey, cfg, title, id, values, saved, error }: {
  collectionKey: string;
  cfg: CollectionConfig;
  title: string;
  id?: string;
  values: Record<string, unknown>;
  saved?: string;
  error?: string;
}) {
  const formId = "item-form";
  const recoverableRecord = recoverable(collectionKey) && recoveryId(id);
  const submittedRating = collectionKey === "testimonials" && !!id?.startsWith("submission-");
  const another = collectionKey !== "cv";
  const iconContext = iconCollections[collectionKey];
  const videoFields = collectionKey === "testimonials" ? cfg.fields.filter(f => ["videoUrl", "videoLayout", "videoShape", "videoPoster"].includes(f.name)) : [];
  const mainFields = cfg.fields.filter((f) => f.type !== "checkbox" && !videoFields.includes(f) && !["seoTitle", "seoDescription"].includes(f.name) && (!iconContext || !["iconMode", "iconName", "iconUrl"].includes(f.name)));
  const sideFields = cfg.fields.filter((f) => f.type === "checkbox");
  const info = where[collectionKey];
  const liveHref = collectionKey === "services" ? (values.publishDetail === true ? servicePath(id, values.slug) : null) : collectionKey === "work" && id ? `/work-with-me/${id}` : info ? info.href(values) : null;
  return (
    <>
      <SaveForm id={formId} action={saveItem}>
      <PageHeader
        title={title}
        crumb={{ label: cfg.label, href: `/admin/content/${collectionKey}` }}
        actions={<>
          {liveHref && <a href={liveHref} target="_blank" rel="noopener noreferrer" className={btnLight}>View on site</a>}
          <RecordSaveButtons another={another} />
        </>}
      />
      {error && <Notice kind="error">{error}</Notice>}
      {saved && <Notice kind="success"><div className="flex flex-wrap items-center justify-between gap-3"><span>{saved === "1" ? (id ? "Saved successfully." : "Saved successfully. You can now add another record.") : saved}</span><div className="flex flex-wrap gap-2">{another && id && <Link href={`/admin/content/${collectionKey}/new`} className={btnLight}>+ Add another {cfg.singular}</Link>}<Link href={`/admin/content/${collectionKey}`} className={btnLight}>View all {cfg.label.toLowerCase()}</Link></div></div></Notice>}
        <input type="hidden" name="collection" value={collectionKey} />
        {id && <input type="hidden" name="id" value={id} />}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-5">
          <Card className="min-w-0">
            <CardHeader title="Record details" />
            <div className="space-y-5 p-4 sm:p-6">
              {mainFields.map((f) => (
                <FieldInput library={["posts","courses","activities","work","services","affiliations","certifications","activityPhotos"].includes(collectionKey)} key={f.name} f={f} id={id ?? "new"} value={collectionKey === "courses" && f.name === "slug" && id && !values.slug ? slugify(String(values.title ?? "")) : collectionKey === "services" && f.name === "text" ? (values.text || values.description) : values[f.name]} locked={!!id && (!!f.readonlyOnEdit || (submittedRating && f.name === "rating"))} />
              ))}
              {iconContext && <SmartIconPicker context={iconContext} initialTitle={String(values.title || values.degree || values.institution || "")} initialSecondary={String(values.category || values.summary || values.text || "")} initialMode={typeof values.iconMode === "string" ? values.iconMode : undefined} initialName={typeof values.iconName === "string" ? values.iconName : undefined} initialUrl={typeof values.iconUrl === "string" ? values.iconUrl : undefined} legacyUrl={collectionKey === "services" && typeof values.icon === "string" ? values.icon : undefined} />}
            </div>
          </Card>
          {videoFields.length > 0 && <Card className="min-w-0"><CardHeader title="Video testimonial" /><div className="space-y-5 p-4 sm:p-6"><p className="text-sm text-[#616161]">Use a square video for consistent cards, or adapt to the original aspect ratio. A video can be used without a written quote.</p>{videoFields.map(f => <FieldInput key={f.name} f={f} id={id ?? "new"} value={values[f.name]} locked={false} />)}</div></Card>}
          {hasRecordSeo(collectionKey) && <SearchListing key={`${collectionKey}:${id??'new'}`} initialTitle={String(values.seoTitle??'')} initialDescription={String(values.seoDescription??'')} fallbackTitle={String(values.title??'')} fallbackDescription={String(values[collectionKey==='posts'?'description':collectionKey==='services'?'text':'summary']??'')} siteName={site.name} siteUrl={SITE_URL} path={recordSeoPath(collectionKey,id,String(values.slug??''),String(values.title??''))} recordKey={collectionKey} id={id} planning={false}/>}
          {collectionKey==='pages' && <Card className="p-5"><Link className="underline text-sm" href="/admin/seo">Manage search engine listings for all website pages</Link></Card>}
          </div>
          <div className="min-w-0 space-y-5">
            {collectionKey!=='pages' && <TagsInput initialTags={tagText(values.tags)}/>}
            {sideFields.length > 0 && (
              <Card>
                <CardHeader title="Visibility" />
                <div className="space-y-3 p-5">
                  {sideFields.map((f) => (
                    <label key={f.name} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name={f.name} defaultChecked={values[f.name] === true} className="h-4 w-4 accent-[#1a1d21]" />
                      {f.label}
                    </label>
                  ))}
                </div>
              </Card>
            )}
            {info && (
              <Card>
                <CardHeader title="Where it appears" />
                <p className="p-5 text-sm text-[#616161]">{info.text}</p>
              </Card>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-[#e3e3e3] bg-white p-3"><Link href={`/admin/content/${collectionKey}`} className={btnLight}>Cancel</Link><RecordSaveButtons another={another}/></div>
      </SaveForm>

      {collectionKey === "activities" && id && <ActivityGalleryUpload slug={id} />}

      {id && (
        <Card className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm font-medium text-[#1a1d21]">Delete this {cfg.singular}</p>
              <p className="text-sm text-[#616161]">{recoverableRecord ? "Moves this record to private Content recovery. Restore as a draft later." : "This removes it from the site permanently."}</p>
            </div>
            <form action={deleteItem}>
              <input type="hidden" name="collection" value={collectionKey} />
              <input type="hidden" name="id" value={id} />
              <ConfirmButton message={recoverableRecord ? `Move this ${cfg.singular} to Content recovery?` : `Delete this ${cfg.singular} permanently? This cannot be undone.`} className={btnDanger}>{recoverableRecord?"Move to recovery":"Delete"}</ConfirmButton>
            </form>
          </div>
        </Card>
      )}
    </>
  );
}
