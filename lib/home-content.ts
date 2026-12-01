// Shared, browser-safe helpers for homepage cards and their public detail routes.
export type Affiliation = { name: string; status: "current" | "past"; logo?: string; href?: string; hidden?: boolean };

export function safeLink(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const v = value.trim();
  if (!v || /[\\\s\x00-\x1f\x7f]/.test(v)) return undefined;
  if (/^\/(?!\/)/.test(v)) return v;
  try {
    const u = new URL(v);
    return (u.protocol === "https:" || u.protocol === "http:") && !u.username && !u.password ? u.href : undefined;
  } catch { return undefined; }
}

export function safeCardImage(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value) ? value : safeLink(value);
}

export function workPath(id: string | undefined): string | undefined {
  return id && /^[A-Za-z0-9_-]{1,80}$/.test(id) ? `/work-with-me/${id}` : undefined;
}

export function homeWork<T extends { hideOnHome?: boolean }>(items: T[]): T[] {
  return items.filter(item => !item.hideOnHome).slice(0, 3);
}

export function mergeAffiliations(defaults: Affiliation[], saved: Affiliation[]): Affiliation[] {
  const key = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");
  const seen = new Set<string>();
  // Saved records are authoritative for matching names, including hidden records.
  return [...saved, ...defaults].filter(org => {
    const k = key(org.name);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return !org.hidden;
  });
}

export function mergeSectionOrder(known: readonly string[], saved: readonly string[]): string[] {
  const result = [...new Set(saved.filter(k => known.includes(k)))];
  for (let i = 0; i < known.length; i++) {
    const k = known[i];
    if (result.includes(k)) continue;
    const next = known.slice(i + 1).find(n => result.includes(n));
    if (next) result.splice(result.indexOf(next), 0, k);
    else result.push(k);
  }
  return result;
}
