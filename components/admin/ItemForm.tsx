import { SmartIconPicker } from "./SmartIconPicker";
import { iconCollections } from "@/lib/smart-icons";
import type { CollectionConfig, Field } from "@/lib/admin-collections";
import { saveItem, deleteItem } from "@/app/admin/(protected)/content/actions";
import { ImageInput } from "./ImageInput";
import { SaveForm } from "./SaveForm";
import { ConfirmButton } from "./ConfirmButton";
import { Card, CardHeader, Notice, PageHeader, btnDanger, btnDark, btnLight, input } from "./ui";
import { slugify } from "@/lib/slug";
import { ActivityGalleryUpload } from "./ActivityGalleryUpload";

const label = "mb-1.5 block text-sm font-medium text-[#1a1d21]";

// Where each collection shows on the public site. Used for the "Where it appears" card.
const where: Record<string, { text: string; href: (v: Record<string, unknown>) => string | null }> = {
  activities: { text: "Published activities appear on /activities. Featured published activities also appear on the homepage.", href: (v) => v.published ? `/activities/${String(v.slug)}` : null },
  certifications: { text: "Shown on About and CV unless hidden.", href: (v) => v.hidden ? null : "/about#certifications" },
  activityPhotos: { text: "Only visible on the associated published activity page.", href: () => null },
  posts: { text: "Published articles appear on the blog and the latest three on the homepage. Drafts stay hidden.", href: (v) => (v.published ? `/blog/${String(v.slug ?? "")}` : null) },
  batches: { text: "Listed under Batch information on the Training page.", href: () => "/training" },
  courses: { text: "Listed on the Training page.", href: () => "/training" },
  affiliations: { text: "Shown under Professional Affiliations on the homepage. Add a record with the same organization name to replace its built-in entry, upload a logo, or hide it. Additional names are appended.", href: () => "/#affiliations" },
  work: { text: "Projects appear on Work With Me with a case study page. The homepage previews the first three projects not excluded from it.", href: () => "/work-with-me" },
  testimonials: { text: "Shown in the matching client/student tab on the homepage unless hidden.", href: () => "/" },
  seoFaqs: { text: "Appears only on the public FAQ page, not in homepage or training FAQs.", href: () => "/faq" },
  faqs: { text: "Each question appears only on the pages you tick under Visibility.", href: () => "/" },
  services: { text: "Shown on the Consulting and Work With Me pages, based on the ticks under Visibility.", href: () => "/consulting" },
  problems: { text: "Shown in the Problems section on the Home page, in the tab you tick.", href: () => "/" },
};

function FieldInput({ f, id, value, locked }: { f: Field; id: string; value: unknown; locked: boolean }) {
  const fid = `${id}-${f.name}`;
  if (f.type === "image") {
    return <ImageInput name={f.name} label={f.label} defaultValue={String(value ?? "")} help={f.help} maxChars={f.maxImageChars} maxSide={f.name === "iconUrl" ? 256 : undefined} keepAlpha={f.name === "issuerLogo" || f.name === "iconUrl" || f.name === "logo"} />;
  }
  if (f.type === "select") {
    const current = value === undefined || value === "" ? f.options?.[0] ?? "" : String(value);
    return (
      <div>
        <label htmlFor={fid} className={label}>{f.label}{f.required && " *"}</label>
        <select id={fid} name={f.name} defaultValue={current} className={input}>
          {(f.options ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        {f.help && <p className="mt-1.5 text-xs text-[#616161]">{f.help}</p>}
      </div>
    );
  }
  return (
    <div>
      <label htmlFor={fid} className={label}>{f.label}{f.required && " *"}</label>
      {f.type === "textarea" || f.type === "longtext" ? (
        <textarea id={fid} name={f.name} rows={f.type === "longtext" ? 16 : 3} defaultValue={String(value ?? "")} maxLength={f.max} className={input} />
      ) : (
        <input
          id={fid}
          name={f.name}
          type={f.type}
          defaultValue={value === undefined ? "" : String(value)}
          maxLength={f.max}
          readOnly={locked}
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
  const iconContext = iconCollections[collectionKey];
  const mainFields = cfg.fields.filter((f) => f.type !== "checkbox" && (!iconContext || !["iconMode", "iconName", "iconUrl"].includes(f.name)));
  const sideFields = cfg.fields.filter((f) => f.type === "checkbox");
  const info = where[collectionKey];
  const liveHref = collectionKey === "work" && id ? `/work-with-me/${id}` : info ? info.href(values) : null;
  return (
    <>
      <PageHeader
        title={title}
        crumb={{ label: cfg.label, href: `/admin/content/${collectionKey}` }}
        actions={<>
          {liveHref && <a href={liveHref} target="_blank" rel="noopener noreferrer" className={btnLight}>View on site</a>}
          <button form={formId} type="submit" className={btnDark}>Save</button>
        </>}
      />
      {error && <Notice kind="error">{error}</Notice>}
      {saved && <Notice kind="success">{saved === "1" ? "Saved. The site updates within a minute." : saved}</Notice>}

      <SaveForm id={formId} action={saveItem}>
        <input type="hidden" name="collection" value={collectionKey} />
        {id && <input type="hidden" name="id" value={id} />}
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <Card>
            <div className="space-y-5 p-5">
              {mainFields.map((f) => (
                <FieldInput key={f.name} f={f} id={id ?? "new"} value={collectionKey === "courses" && f.name === "slug" && id && !values.slug ? slugify(String(values.title ?? "")) : values[f.name]} locked={!!id && !!f.readonlyOnEdit} />
              ))}
              {iconContext && <SmartIconPicker context={iconContext} initialTitle={String(values.title || values.degree || values.institution || "")} initialSecondary={String(values.category || values.summary || values.text || "")} initialMode={typeof values.iconMode === "string" ? values.iconMode : undefined} initialName={typeof values.iconName === "string" ? values.iconName : undefined} initialUrl={typeof values.iconUrl === "string" ? values.iconUrl : undefined} legacyUrl={collectionKey === "services" && typeof values.icon === "string" ? values.icon : undefined} />}
            </div>
          </Card>
          <div className="space-y-6">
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
      </SaveForm>

      {collectionKey === "activities" && id && <ActivityGalleryUpload slug={id} />}

      {id && (
        <Card className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm font-medium text-[#1a1d21]">Delete this {cfg.singular}</p>
              <p className="text-sm text-[#616161]">This removes it from the site permanently.</p>
            </div>
            <form action={deleteItem}>
              <input type="hidden" name="collection" value={collectionKey} />
              <input type="hidden" name="id" value={id} />
              <ConfirmButton message={`Delete this ${cfg.singular} permanently? This cannot be undone.`} className={btnDanger}>Delete</ConfirmButton>
            </form>
          </div>
        </Card>
      )}
    </>
  );
}
