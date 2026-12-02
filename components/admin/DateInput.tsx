"use client";

import { useRef, useState } from "react";
import { CalendarDays } from "@/components/icons/FilledIcons";
import { dateDraft, formatDateDraft, months, type DateDraft, type DatePrecision } from "@/lib/admin-dates";
import { btnLight, btnDark, input } from "./ui";

// A bounded, searchable native list avoids forcing admins to type years. Older or
// future years already in a record remain available; arbitrary text is still editable.
const commonYears = Array.from({length: 201}, (_, i) => String(2100 - i));
function YearSelect({ id, value, onChange, disabled }: {id:string;value:string;onChange:(value:string)=>void;disabled?:boolean}) {
  const years = value && !commonYears.includes(value) ? [value, ...commonYears] : commonYears;
  return <select id={id} form="admin-date-draft-only" value={value} onChange={e=>onChange(e.target.value)} disabled={disabled} className={input}><option value="">Select year</option>{years.map(y=><option key={y} value={y}>{y}</option>)}</select>;
}

const labelClass = "mb-1.5 block text-sm font-medium text-[#1a1d21]";
type Props = { id: string; name: string; label: string; defaultValue: string; required?: boolean; max?: number; help?: string; locked?: boolean; precision: DatePrecision; allowRange?: boolean; presentAsEmpty?: boolean; iso?: boolean };

// Browser-native day calendar for exact dates. Legacy text dates retain their original
// values, with a separate precision-aware picker that updates only on Apply.
export function DateInput({ id, name, label, defaultValue, required, max, help, locked, precision, allowRange = false, presentAsEmpty = false, iso = false }: Props) {
  const field = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateDraft>(() => dateDraft(defaultValue, precision, allowRange));
  const patch = (v: Partial<DateDraft>) => setDraft(d => ({ ...d, ...v }));
  const formatted = formatDateDraft(draft);
  const desc = `${id}-date-help`;
  function close() { setOpen(false); toggle.current?.focus(); }
  function apply(value: string) {
    if (!field.current || locked) return;
    field.current.value = value;
    // SaveForm listens to bubbling input events for its unsaved-changes guard.
    field.current.dispatchEvent(new Event("input", { bubbles: true }));
    close();
  }
  function openPicker() {
    if (iso) {
      field.current?.focus();
      try { field.current?.showPicker?.(); } catch { /* Native control remains usable. */ }
      return;
    }
    if (open) { close(); return; }
    setDraft(dateDraft(field.current?.value ?? "", precision, allowRange));
    setOpen(true);
  }
  return <div className="min-w-0">
    <label htmlFor={id} className={labelClass}>{label}{required && " *"}</label>
    <div className="flex items-stretch gap-2">
      <input ref={field} id={id} name={name} type={iso ? "date" : "text"} defaultValue={defaultValue} required={required && !locked} readOnly={locked} maxLength={iso ? undefined : max} min={iso ? "0001-01-01" : undefined} max={iso ? "9999-12-31" : undefined} aria-describedby={desc} className={`${input} min-w-0 flex-1 ${locked ? "bg-[#f6f6f7]" : ""}`} />
      {!locked && <button ref={toggle} type="button" className={`${btnLight} shrink-0`} aria-label={`Choose ${label.toLowerCase()}`} aria-expanded={iso ? undefined : open} aria-controls={iso ? undefined : `${id}-picker`} onClick={openPicker}><CalendarDays size={17} aria-hidden="true"/><span className="hidden sm:inline">Calendar</span></button>}
    </div>
    <p id={desc} className="mt-1.5 text-xs text-[#616161]">{help ? `${help} ` : ""}{iso ? "Select a date from the calendar." : "Use the picker or enter the existing display format manually."}</p>
    {!iso && open && !locked && <div id={`${id}-picker`} className="mt-2 space-y-3 rounded-lg border border-[#c9cccf] bg-[#f7f7f7] p-3" role="group" aria-label={`Date picker for ${label}`} onKeyDown={e => { if (e.key === "Escape") { e.preventDefault(); close(); } }}>
      <div>
        <label htmlFor={`${id}-precision`} className={labelClass}>Date format</label>
        <select id={`${id}-precision`} form="admin-date-draft-only" value={draft.mode} onChange={e => patch({mode:e.target.value as DatePrecision})} className={input}>
          <option value="day">Full date</option><option value="month">Month and year</option><option value="year">Year only</option>{allowRange && <option value="range">Year range</option>}
        </select>
      </div>
      {draft.mode === "day" ? <div><label htmlFor={`${id}-day`} className={labelClass}>Select date</label><input id={`${id}-day`} form="admin-date-draft-only" type="date" value={draft.day} onChange={e => patch({day:e.target.value})} className={input}/></div> : <div className="grid gap-3 sm:grid-cols-2">
        {draft.mode === "month" && <div><label htmlFor={`${id}-month`} className={labelClass}>Month</label><select id={`${id}-month`} form="admin-date-draft-only" value={draft.month} onChange={e => patch({month:e.target.value})} className={input}><option value="">Select month</option>{months.map((m,i)=><option key={m} value={String(i+1).padStart(2,"0")}>{m}</option>)}</select></div>}
        <div><label htmlFor={`${id}-year`} className={labelClass}>{draft.mode === "range" ? "Start year" : "Year"}</label><YearSelect id={`${id}-year`} value={draft.year} onChange={year=>patch({year})}/></div>
        {draft.mode === "range" && <><div><label htmlFor={`${id}-end-year`} className={labelClass}>End year</label><YearSelect id={`${id}-end-year`} disabled={draft.ongoing} value={draft.endYear} onChange={endYear=>patch({endYear})}/></div><label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" form="admin-date-draft-only" checked={draft.ongoing} onChange={e => patch({ongoing:e.target.checked})}/> Ongoing / Present</label></>}
      </div>}
      <p aria-live="polite" className="text-xs text-[#616161]">{formatted ? `Selected: ${formatted}` : "Choose a complete, valid date or year range."}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnDark} disabled={!formatted || (!!max && formatted.length > max)} onClick={() => formatted && apply(formatted)}>Apply date</button>
        {presentAsEmpty && <button type="button" className={btnLight} onClick={() => apply("")}>Present</button>}
        {!required && !presentAsEmpty && <button type="button" className={btnLight} onClick={() => apply("")}>Clear</button>}
        <button type="button" className={btnLight} onClick={close}>Cancel</button>
      </div>
    </div>}
  </div>;
}
