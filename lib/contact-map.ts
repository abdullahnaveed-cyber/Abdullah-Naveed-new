/** Accept a Google Maps share/embed URL or the iframe HTML copied from Google.
 * Only the validated src is ever rendered; the supplied HTML is never injected. */
export function googleMapEmbed(value: string | undefined): string | undefined {
  const raw = value?.trim();
  if (!raw || raw.length > 6000) return undefined;
  const src = raw.startsWith("<")
    ? raw.match(/^<iframe\b[^>]*?\s+src\s*=\s*(["'])(.*?)\1/i)?.[2]
    : raw;
  if (!src) return undefined;
  try {
    const url = new URL(src.replace(/&amp;/g, "&"));
    if (url.protocol !== "https:" || url.username || url.password || url.port || !["www.google.com", "google.com", "maps.google.com"].includes(url.hostname)) return undefined;
    const shared = url.pathname === "/maps/embed" && !!url.searchParams.get("pb");
    const api = /^\/maps\/embed\/v1\/(place|view|directions|streetview|search)$/.test(url.pathname) && !!url.searchParams.get("key");
    const legacy = ["/maps", "/maps/", "/"].includes(url.pathname) && url.searchParams.get("output") === "embed";
    return shared || api || legacy ? url.href : undefined;
  } catch { return undefined; }
}

export function mapDirections(address: string): string | undefined {
  const destination = address.trim();
  if (!destination) return undefined;
  return `https://www.google.com/maps/dir/?${new URLSearchParams({ api: "1", destination })}`;
}

export function httpsLink(value: string | undefined): string | undefined {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch { return undefined; }
}

const topics = new Map([
  ["consulting", "Consulting"], ["enroll", "Training"], ["syllabus", "Training"], ["training", "Training"],
  ["hiring", "Hiring"], ["event-invitation", "Event Invitation"], ["start-a-project", "Start a Project"], ["other", "Other"],
]);
export function contactTopic(raw: string | string[] | undefined): string {
  return topics.get((Array.isArray(raw) ? raw[0] : raw)?.trim().toLowerCase() ?? "") ?? "Consulting";
}
