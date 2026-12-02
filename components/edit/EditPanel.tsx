"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Pencil, X } from "@/components/icons/FilledIcons";
import { editSections, type EditSection } from "@/lib/edit-sections";
import { FONT_OPTIONS } from "@/lib/theme";
import { ImageInput } from "@/components/admin/ImageInput";
import { SaveForm } from "@/components/admin/SaveForm";
import { savePart } from "@/app/site-edit/actions";

type Payload = { admin: boolean; settings?: Record<string, string>; labels?: Record<string, string> };

const imageLimits: Record<string, [number, number]> = {
  heroImage: [1200, 700000], storyImage: [1200, 700000], logoImage: [600, 300000], faviconImage: [256, 100000],
};
const longKeys = ["aboutLead", "aboutRest", "heroRoles", "consultingIntro", "trainingIntro", "workIntro", "step1Text", "step2Text", "step3Text", "faqSubheading"];
const colorKeys = ["colorBrand", "colorBrandDark", "colorNavy", "colorInk", "colorPage"];
const numberKeys: Record<string, [number, number]> = { heroZoom: [50, 200], heroPosX: [0, 100], heroPosY: [0, 100], logoHeight: [20, 80], sectionPad: [0, 120], sectionGap: [0, 120] };
const input = "w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm text-[#1a1d21]";

function Field({ k, label, value }: { k: string; label: string; value: string }) {
  const id = `e-${k}`;
  if (imageLimits[k]) {
    const [maxSide, maxChars] = imageLimits[k];
    return <ImageInput name={k} label={label} defaultValue={value} maxSide={maxSide} maxChars={maxChars} keepAlpha={k === "logoImage" || k === "faviconImage"} />;
  }
  const title = <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#1a1d21]">{label}</label>;
  if (k === "fontChoice") return (
    <div>{title}<select id={id} name={k} defaultValue={value} className={input}>{FONT_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}</select></div>
  );
  if (k === "guideSpacing") return (
    <div>{title}<select id={id} name={k} defaultValue={value} className={input}><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></div>
  );
  if (colorKeys.includes(k)) return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="text-sm font-medium text-[#1a1d21]">{label}</label>
      <input id={id} name={k} type="color" defaultValue={value} className="h-9 w-14 cursor-pointer rounded border border-[#c9cccf] bg-white p-1" />
    </div>
  );
  if (numberKeys[k]) {
    const [lo, hi] = numberKeys[k];
    return <div>{title}<input id={id} name={k} type="number" min={lo} max={hi} step={1} defaultValue={value} className={input} /></div>;
  }
  if (longKeys.includes(k)) return <div>{title}<textarea id={id} name={k} rows={4} maxLength={500} defaultValue={value} className={input} /></div>;
  if (k === "storyText") return <div>{title}<textarea id={id} name={k} rows={10} maxLength={4000} defaultValue={value} className={input} /></div>;
  return <div>{title}<input id={id} name={k} maxLength={300} defaultValue={value} className={input} /></div>;
}

export function EditPanel() {
  const router = useRouter();
  const [data, setData] = useState<Payload | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<EditSection | null>(null);
  const [flash, setFlash] = useState("");

  async function load() {
    if (!document.cookie.split("; ").includes("admin_hint=1")) { setData({ admin: false }); return; }
    try {
      const r = await fetch("/api/admin/me", { cache: "no-store" });
      setData((await r.json()) as Payload);
    } catch {
      setData({ admin: false });
    }
  }
  useEffect(() => { load(); }, []);

  if (!data?.admin || !data.settings || !data.labels) return null;
  const settings = data.settings;
  const labels = data.labels;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1a1d21] px-5 py-3 text-sm font-medium text-white shadow-xl"
      >
        <Pencil size={16} aria-hidden="true" /> Edit site
      </button>
    );
  }

  return (
    <aside aria-label="Site editor" className="fixed inset-y-0 right-0 z-[70] flex w-[min(440px,100vw)] flex-col bg-white text-[#1a1d21] shadow-2xl">
      <header className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
        {active ? (
          <button type="button" onClick={() => setActive(null)} className="flex items-center gap-1 text-sm text-[#616161] hover:text-[#1a1d21]">
            <ChevronLeft size={16} aria-hidden="true" /> All sections
          </button>
        ) : (
          <p className="text-sm font-semibold">Edit site</p>
        )}
        <button type="button" onClick={() => { setOpen(false); setActive(null); setFlash(""); }} aria-label="Close editor" className="rounded-full p-1 hover:bg-[#f1f2f4]">
          <X size={18} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-5">
        {!active ? (
          <>
            <p className="mb-4 text-sm text-[#616161]">Choose a section to edit. Changes show on the site right after you save.</p>
            <ul className="divide-y divide-[#ebebeb] rounded-xl border border-[#e3e3e3]">
              {editSections.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => { setActive(s); setFlash(""); }} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#f6f6f7]">
                    <span>
                      <span className="block text-sm font-medium">{s.title}</span>
                      <span className="block text-xs text-[#616161]">{s.help}</span>
                    </span>
                    <span className="text-[#616161]" aria-hidden="true">→</span>
                  </button>
                </li>
              ))}
            </ul>
            <a href="/admin/settings" className="mt-6 block text-center text-sm text-[#005bd3] hover:underline">Open full settings and integrations</a>
          </>
        ) : (
          <>
            <h2 className="text-lg font-semibold">{active.title}</h2>
            <p className="mb-5 text-sm text-[#616161]">{active.help}</p>
            {flash && <p role="status" className="mb-4 rounded-lg bg-[#f1fbf6] px-3 py-2 text-sm text-[#005d3b]">{flash}</p>}
            <SaveForm
              key={active.id}
              id={`edit-${active.id}`}
              action={savePart}
              onSaved={() => { setFlash(`Saved. ${active.title} is updated on the site.`); load(); router.refresh(); }}
            >
              {active.keys.map((k) => (
                <Field key={k} k={k} label={labels[k] ?? k} value={settings[k] ?? ""} />
              ))}
              <button type="submit" className="w-full rounded-full bg-[#1a1d21] px-6 py-3 text-sm font-medium text-white hover:bg-black">Save {active.title.toLowerCase()}</button>
            </SaveForm>
          </>
        )}
      </div>
    </aside>
  );
}
