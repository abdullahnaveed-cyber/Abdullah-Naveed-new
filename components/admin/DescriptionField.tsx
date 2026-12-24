"use client";
import { useState } from "react";
// Description textarea with live character counter + card guidance (2026-12-25):
// long descriptions are fine — cards clamp to 2-3 lines, detail page shows full.
export function DescriptionField({ name = "description", label = "Description", defaultValue = "", rows = 3, className = "", inputClassName = "" }: {
  name?: string; label?: string; defaultValue?: string; rows?: number; className?: string; inputClassName?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  return <label className={className}>{label}
    <textarea name={name} rows={rows} value={value} onChange={(e) => setValue(e.currentTarget.value)} className={inputClassName} />
    <span className="text-xs font-normal text-[#5d6573]">{value.length} characters · Card par pehli 2–3 lines dikhengi, poori description detail page par khulegi. Short aur clear rakho — takreeban 120–200 characters best hain.</span>
  </label>;
}
