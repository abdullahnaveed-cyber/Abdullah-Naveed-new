// Keep full dates timezone-independent and preserve the existing text field formats.
export const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
export type DatePrecision = "day" | "month" | "year" | "range";
export type DateDraft = { mode: DatePrecision; day: string; month: string; year: string; endYear: string; ongoing: boolean };
export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
const validYear = (v: string) => /^\d{4}$/.test(v) && Number(v) > 0;
const validMonth = (v: string) => /^(?:0[1-9]|1[0-2])$/.test(v);
export function formatDateDraft(d: DateDraft): string | null {
  if (d.mode === "day") {
    if (!isCalendarDate(d.day)) return null;
    const [y,m,day] = d.day.split("-");
    return `${Number(day)} ${months[Number(m)-1]} ${y}`;
  }
  if (!validYear(d.year)) return null;
  if (d.mode === "year") return d.year;
  if (d.mode === "month") return validMonth(d.month) ? `${months[Number(d.month)-1]} ${d.year}` : null;
  if (d.ongoing) return `${d.year} – Present`;
  return validYear(d.endYear) && Number(d.endYear) >= Number(d.year) ? `${d.year} – ${d.endYear}` : null;
}
export function dateDraft(value: string, preferred: DatePrecision, allowRange: boolean): DateDraft {
  const d: DateDraft = { mode: preferred, day: "", month: "", year: "", endYear: "", ongoing: false };
  const v = value.trim();
  if (isCalendarDate(v)) return { ...d, mode: "day", day: v, year: v.slice(0,4), month: v.slice(5,7) };
  const range = v.match(/^(\d{4})\s*[–—-]\s*(\d{4}|Present|Current)$/i);
  if (allowRange && range) return { ...d, mode: "range", year: range[1], endYear: /^\d{4}$/.test(range[2]) ? range[2] : "", ongoing: !/^\d{4}$/.test(range[2]) };
  if (validYear(v)) return { ...d, mode: "year", year: v };
  const parts = v.match(/^(?:(\d{1,2})\s+)?([a-z]+)\s+(\d{4})$/i);
  if (parts) {
    const m = months.findIndex(name => name.toLowerCase() === parts[2].toLowerCase() || name.slice(0,3).toLowerCase() === parts[2].toLowerCase());
    if (m >= 0 && validYear(parts[3])) {
      const month = String(m+1).padStart(2,"0");
      const day = parts[1] ? `${parts[3]}-${month}-${parts[1].padStart(2,"0")}` : "";
      if (day && isCalendarDate(day)) return { ...d, mode: "day", day, month, year: parts[3] };
      if (!parts[1]) return { ...d, mode: "month", month, year: parts[3] };
    }
  }
  return d;
}
