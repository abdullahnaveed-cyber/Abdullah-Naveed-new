"use client";
import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, ExternalLink, Monitor, Smartphone } from "@/components/icons/FilledIcons";
import { EDIT_PAGES } from "@/lib/edit-sections";
import { saveEditor } from "@/app/admin/editor/actions";

type Field = { key: string; label: string };
type Section = { id: string; title: string; help: string; fields: Field[]; page?: string; manage?: { label: string; href: string }[] };
type Props = { sections: Section[]; initial: Record<string, string>; fontOptions: { value: string; label: string }[] };

// Which sections belong to which page. Sections not listed here for a page stay under "Whole site".
const PAGES = EDIT_PAGES;

const IMAGE_LIMITS: Record<string, { max: number; chars: number }> = {
  heroImage: { max: 1600, chars: 650_000 },
  storyImage: { max: 1400, chars: 650_000 },
  logoImage: { max: 600, chars: 280_000 },
  footerLogoImage: { max: 600, chars: 280_000 },
  faviconImage: { max: 192, chars: 90_000 },
  step1Image: { max: 1000, chars: 400_000 },
  step2Image: { max: 1000, chars: 400_000 },
  step3Image: { max: 1000, chars: 400_000 },
};
const RANGES: Record<string, [number, number]> = {
  heroZoom: [50, 200], heroPosX: [0, 100], heroPosY: [0, 100], sectionPad: [0, 120], sectionGap: [0, 120], logoHeight: [20, 80], footerLogoHeight: [20, 80], heroBgOpacity: [0,100], pageWidth: [960,1600], sideSpaceMobile: [8,48], sideSpaceDesktop: [8,120], sectionScale: [40,200], gapScale: [40,200],
};
const COLORS = new Set(["colorBrand", "colorBrandDark", "colorNavy", "colorInk", "colorPage", "heroBgColor"]);
const AREAS: Record<string, number> = {
  valueStatement: 2, heroRoles: 3, aboutLead: 4, aboutRest: 3, consultingIntro: 3, trainingIntro: 3, workIntro: 3,
  step1Text: 3, step2Text: 3, step3Text: 3, storyText: 10, seoDescription: 3,
};
const SPACING_OPTIONS = [{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }];

const inputCls = "w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm focus:border-[#005bd3] focus:outline-none focus:ring-2 focus:ring-[#005bd3]/20";
const btnCls = "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:opacity-50";

// Shrinks a chosen picture in the browser so it fits the size limits, and returns it as a data URL.
async function toDataUrl(file: File, key: string): Promise<string> {
  const { max, chars } = IMAGE_LIMITS[key];
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("Could not read this picture."));
      i.src = url;
    });
    let scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    for (let attempt = 0; attempt < 8; attempt++) {
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not process this picture.");
      ctx.drawImage(img, 0, 0, w, h);
      for (const q of [0.88, 0.78, 0.68, 0.55]) {
        let out = canvas.toDataURL("image/webp", q);
        if (!out.startsWith("data:image/webp")) out = canvas.toDataURL("image/jpeg", q);
        if (out.length <= chars) return out;
      }
      scale *= 0.8;
    }
    throw new Error("This picture is too large. Please choose a smaller one.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Label({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">{children}</label>;
}

function ImageField({ k, label, value, onChange }: { k: string; label: string; value: string; onChange: (v: string) => void }) {
  const [error, setError] = useState("");
  async function pick(file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      onChange(await toDataUrl(file, k));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not use this picture.");
    }
  }
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">{label}</p>
      <div className="flex items-center gap-3 rounded-lg border border-[#c9cccf] bg-white p-3">
        <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-md bg-[#f1f2f4] text-xs text-[#616161]">
          {value ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={value} alt="" className="h-full w-full object-cover" /> : "No photo"}
        </div>
        <div className="flex flex-wrap gap-2">
          <label className={`${btnCls} cursor-pointer border border-[#c9cccf] bg-white hover:bg-[#f6f6f7]`}>
            {value ? "Change" : "Choose photo"}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {value && <button type="button" onClick={() => onChange("")} className={`${btnCls} border border-[#c9cccf] bg-white hover:bg-[#f6f6f7]`}>Remove</button>}
        </div>
      </div>
      {error && <p role="alert" className="mt-1.5 text-xs text-[#d72c0d]">{error}</p>}
    </div>
  );
}

function FieldInput({ f, value, onChange, fontOptions }: { f: Field; value: string; onChange: (v: string) => void; fontOptions: Props["fontOptions"] }) {
  const id = `f-${f.key}`;
  if (IMAGE_LIMITS[f.key]) return <ImageField k={f.key} label={f.label} value={value} onChange={onChange} />;
  if (COLORS.has(f.key)) {
    const hex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000";
    return (
      <div>
        <Label htmlFor={id}>{f.label}</Label>
        <div className="flex items-center gap-2">
          <input type="color" aria-label={f.label} value={hex} onChange={(e) => onChange(e.target.value)} className="h-10 w-12 cursor-pointer rounded-md border border-[#c9cccf] bg-white p-1" />
          <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} placeholder="#000000" />
        </div>
      </div>
    );
  }
  if (f.key === "fontChoice" || f.key === "guideSpacing") {
    const opts = f.key === "fontChoice" ? fontOptions : SPACING_OPTIONS;
    return (
      <div>
        <Label htmlFor={id}>{f.label}</Label>
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>
          {!opts.some((o) => o.value === value) && <option value={value}>{value || "Choose…"}</option>}
          {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
    );
  }
  const range = RANGES[f.key];
  if (range) {
    const n = Number(value);
    return (
      <div>
        <Label htmlFor={id}>{f.label}</Label>
        <div className="flex items-center gap-3">
          <input type="range" min={range[0]} max={range[1]} value={Number.isFinite(n) && value !== "" ? n : range[0]} onChange={(e) => onChange(e.target.value)} className="min-w-0 flex-1" aria-label={f.label} />
          <input id={id} type="number" min={range[0]} max={range[1]} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} !w-20`} />
        </div>
        <p className="mt-1 text-xs text-[#616161]">From {range[0]} to {range[1]}.</p>
      </div>
    );
  }
  const rows = f.key.startsWith("copy_") ? 3 : f.key === "contactMapEmbed" ? 6 : AREAS[f.key];
  return (
    <div>
      <Label htmlFor={id}>{f.label}</Label>
      {rows ? (
        <textarea id={id} rows={rows} maxLength={f.key.startsWith("copy_") ? 500 : f.key === "contactMapEmbed" ? 6000 : undefined} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} />
      ) : (
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} />
      )}
    </div>
  );
}

export function Editor({ sections, initial, fontOptions }: Props) {
  const [values, setValues] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [pageId, setPageId] = useState("home");
  const [sectionQuery, setSectionQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [previewKey, setPreviewKey] = useState(0);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();

  const byId = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections]);
  const page = PAGES.find((p) => p.id === pageId) ?? PAGES[0];
  const matches = (s: Section) => !sectionQuery.trim() || `${s.title} ${s.fields.map(f => f.label).join(" ")}`.toLowerCase().includes(sectionQuery.trim().toLowerCase());
  const pageSections = sections.filter(s => s.page === page.id && matches(s));
  const globalSections = page.id === "global" ? [] : sections.filter(s => s.page === "global" && matches(s));
  const open = openId ? byId.get(openId) ?? null : null;
  const isDirty = (s: Section) => s.fields.some((f) => values[f.key] !== saved[f.key]);
  const anyDirty = sections.some(isDirty);

  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [anyDirty]);

  function openSection(id: string) { setOpenId(id); setMsg(null); }

  // Preview iframe se section click hone par wo section sidebar mein khulta hai
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type !== "edit-section") return;
      const id = String(e.data.section ?? "");
      if (!byId.has(id)) return;
      const owner = PAGES.find((p) => p.id === byId.get(id)?.page);
      if (owner) setPageId(owner.id);
      setOpenId(id);
      setMsg(null);
      setTab("edit");
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [byId]);

  function save() {
    if (!open) return;
    setMsg(null);
    const fd = new FormData();
    for (const f of open.fields) if (values[f.key] !== saved[f.key]) fd.set(f.key, values[f.key] ?? "");
    start(async () => {
      try {
        const res = await saveEditor(fd);
        if ("error" in res) { setMsg({ kind: "error", text: res.error }); return; }
        setValues((v) => ({ ...v, ...res.values }));
        setSaved((v) => ({ ...v, ...res.values }));
        setPreviewKey((k) => k + 1);
        setMsg({ kind: "ok", text: "Saved. The preview has been refreshed." });
      } catch {
        setMsg({ kind: "error", text: "Could not save. Check your connection and try again." });
      }
    });
  }

  function SectionRow({ s }: { s: Section }) {
    return (
      <li>
        <button type="button" onClick={() => openSection(s.id)} className="flex w-full items-center gap-3 rounded-lg border border-[#e3e3e3] bg-white px-3 py-3 text-left hover:bg-[#f6f6f7]">
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-2 text-sm font-medium">{s.title}{isDirty(s) && <span className="h-2 w-2 rounded-full bg-[#b98900]" title="Unsaved changes" />}</span>
            <span className="mt-0.5 block text-xs text-[#616161]">{s.help}</span>
          </span>
          <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-[#616161]" />
        </button>
      </li>
    );
  }

  return (
    <div className="ui-visual-editor fixed inset-0 z-[9999] flex flex-col bg-[#f1f2f4] text-[#1a1d21]">
      <header className="flex flex-wrap items-center gap-2 border-b border-[#e3e3e3] bg-white px-3 py-2">
        <Link href="/admin" className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm hover:bg-[#f1f2f4]"><ArrowLeft size={16} aria-hidden="true" /><span className="hidden sm:inline">Admin</span></Link>
        <span className="text-sm font-semibold">Editor</span>
        <select aria-label="Page to edit" value={pageId} onChange={(e) => { setPageId(e.target.value); setSectionQuery(""); setOpenId(null); setMsg(null); }} className="min-w-0 max-w-full rounded-lg border border-[#c9cccf] bg-white px-2.5 py-1.5 text-sm">
          {PAGES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center rounded-lg border border-[#c9cccf] bg-white p-0.5 lg:flex" role="group" aria-label="Preview size">
            <button type="button" aria-pressed={device === "desktop"} aria-label="Desktop preview" onClick={() => setDevice("desktop")} className={`rounded-md p-1.5 ${device === "desktop" ? "bg-[#1a1d21] text-white" : ""}`}><Monitor size={16} /></button>
            <button type="button" aria-pressed={device === "mobile"} aria-label="Phone preview" onClick={() => setDevice("mobile")} className={`rounded-md p-1.5 ${device === "mobile" ? "bg-[#1a1d21] text-white" : ""}`}><Smartphone size={16} /></button>
          </div>
          <a href={page.path} target="_blank" rel="noopener noreferrer" className={`${btnCls} hidden border border-[#c9cccf] bg-white hover:bg-[#f6f6f7] sm:inline-flex`}>View site <ExternalLink size={14} aria-hidden="true" /></a>
          <button type="button" onClick={save} disabled={!open || !isDirty(open) || pending} className={`${btnCls} bg-[#1a1d21] text-white hover:bg-black`}>{pending ? "Saving…" : "Save"}</button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className={`${tab === "edit" ? "flex" : "hidden"} w-full flex-col border-r border-[#e3e3e3] bg-[#fafafa] lg:flex lg:w-[380px] lg:shrink-0`}>
          {!open ? (
            <div className="flex-1 space-y-6 overflow-y-auto p-4">
              <input aria-label="Search sections" placeholder="Search sections" value={sectionQuery} onChange={e => setSectionQuery(e.target.value)} className={inputCls}/>
              <div>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#616161]">{page.label} page</h2>
                <ul className="space-y-2">{pageSections.map((s) => <SectionRow key={s.id} s={s} />)}</ul>
                {page.id === "home" && <Link href="/admin/home" className="mt-3 inline-block text-sm text-[#005bd3] underline">Reorder or hide home sections</Link>}
              </div>
              {globalSections.length > 0 && (
                <div>
                  <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#616161]">Whole site</h2>
                  <ul className="space-y-2">{globalSections.map((s) => <SectionRow key={s.id} s={s} />)}</ul>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="border-b border-[#e3e3e3] bg-white px-4 py-3">
                <button type="button" onClick={() => { setOpenId(null); setMsg(null); }} className="mb-1 inline-flex items-center gap-1 text-sm text-[#616161] hover:text-[#1a1d21]"><ArrowLeft size={14} aria-hidden="true" /> All sections</button>
                <h2 className="text-base font-semibold">{open.title}</h2>
                <p className="text-xs text-[#616161]">{open.help}</p>
              </div>
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4">
                {open.manage?.map(link => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="block rounded-lg border bg-white p-3 text-sm font-medium text-[#005bd3]">{link.label} ↗</a>)}
                {open.fields.map((f) => (
                  <FieldInput key={f.key} f={f} value={values[f.key] ?? ""} fontOptions={fontOptions} onChange={(v) => setValues((s) => ({ ...s, [f.key]: v }))} />
                ))}
              </div>
              <div className="border-t border-[#e3e3e3] bg-white p-3">
                {msg && <p role={msg.kind === "error" ? "alert" : "status"} className={`mb-2 rounded-lg px-3 py-2 text-xs ${msg.kind === "error" ? "bg-[#fed3d1] text-[#8e1f0b]" : "bg-[#aee9d1] text-[#005d3b]"}`}>{msg.text}</p>}
                <button type="button" onClick={save} disabled={!isDirty(open) || pending} className={`${btnCls} w-full bg-[#1a1d21] text-white hover:bg-black`}>{pending ? "Saving…" : isDirty(open) ? "Save changes" : "No changes"}</button>
              </div>
            </>
          )}
        </aside>

        <section aria-label="Website preview" className={`${tab === "preview" ? "flex" : "hidden"} min-w-0 flex-1 justify-center bg-[#e4e5e7] lg:flex lg:p-4`}>
          <iframe
            key={previewKey}
            title="Site preview"
            src={`${page.path}?editor=${previewKey}`}
            className={`h-full border-0 bg-white lg:rounded-lg lg:shadow ${device === "mobile" ? "w-full lg:w-[390px]" : "w-full"}`}
          />
        </section>
      </div>

      <nav aria-label="Editor view" className="flex border-t border-[#e3e3e3] bg-white lg:hidden">
        <button type="button" onClick={() => setTab("edit")} aria-pressed={tab === "edit"} className={`flex-1 py-3 text-sm font-medium ${tab === "edit" ? "bg-[#1a1d21] text-white" : ""}`}>Edit</button>
        <button type="button" onClick={() => setTab("preview")} aria-pressed={tab === "preview"} className={`flex-1 py-3 text-sm font-medium ${tab === "preview" ? "bg-[#1a1d21] text-white" : ""}`}>Preview</button>
      </nav>
    </div>
  );
}
