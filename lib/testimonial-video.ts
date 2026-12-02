// Browser-safe video URL parsing. Never embed arbitrary pages or user-supplied iframe HTML.
export const videoLayouts = ["Square (1:1)", "Adapt to video size"] as const;
export const videoShapes = ["Automatic", "Landscape (16:9)", "Portrait (9:16)", "Square (1:1)", "Classic (4:3)"] as const;
export type VideoLayout = typeof videoLayouts[number];
export type VideoShape = typeof videoShapes[number];
export type VideoSource = { kind: "file" | "youtube" | "vimeo" | "link"; href: string; src: string; ratio: number };
export function videoLayout(value: unknown): VideoLayout { return value === videoLayouts[1] ? videoLayouts[1] : videoLayouts[0]; }
export function videoShape(value: unknown): VideoShape { return videoShapes.find(s => s === value) ?? videoShapes[0]; }
export function testimonialVideo(value: unknown): VideoSource | undefined {
  if (typeof value !== "string" || /[\\\s\x00-\x1f\x7f]/.test(value.trim())) return;
  let u: URL;
  try { u = new URL(value.trim()); } catch { return; }
  if (u.protocol !== "https:" || u.username || u.password || u.port || !u.hostname) return;
  const href = u.href;
  const host = u.hostname;
  const parts = u.pathname.split("/").filter(Boolean);
  if (["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com", "youtube-nocookie.com", "youtu.be"].includes(host)) {
    const shorts = parts[0] === "shorts";
    const id = host === "youtu.be" ? parts[0] : u.pathname === "/watch" ? u.searchParams.get("v") : ["shorts", "embed", "live"].includes(parts[0]) ? parts[1] : "";
    if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return { kind: "youtube", href, src: `https://www.youtube-nocookie.com/embed/${id}`, ratio: shorts ? 9/16 : 16/9 };
  }
  if (["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(host)) {
    const id = host === "player.vimeo.com" && parts[0] === "video" ? parts[1] : parts[0];
    if (id && /^\d{1,20}$/.test(id)) {
      const hash = u.searchParams.get("h") || (host === "player.vimeo.com" ? "" : parts[1]);
      const params = new URLSearchParams({ dnt: "1" });
      if (hash && /^[A-Za-z0-9]{1,80}$/.test(hash)) params.set("h", hash);
      return { kind: "vimeo", href, src: `https://player.vimeo.com/video/${id}?${params}`, ratio: 16/9 };
    }
  }
  if (/\.(mp4|webm|ogg|ogv|mov)$/i.test(u.pathname)) return { kind: "file", href, src: href, ratio: 1 };
  return { kind: "link", href, src: "", ratio: 1 };
}
export function videoRatio(layout: unknown, shape: unknown, sourceRatio: number, measured?: number): number {
  if (videoLayout(layout) === videoLayouts[0]) return 1;
  switch (videoShape(shape)) {
    case "Landscape (16:9)": return 16/9;
    case "Portrait (9:16)": return 9/16;
    case "Square (1:1)": return 1;
    case "Classic (4:3)": return 4/3;
    default: return measured && Number.isFinite(measured) && measured > 0 ? measured : sourceRatio > 0 && Number.isFinite(sourceRatio) ? sourceRatio : 1;
  }
}
