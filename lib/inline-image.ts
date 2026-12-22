import { safeCardImage } from "./home-content";
// Firestore uploads are stored as base64 data URLs. Inlining them in HTML
// made pages (esp. Work With Me / testimonials) megabytes heavy and slow.
// Serve them instead from a cached image route; HTML carries only the URL.
export const INLINE_IMAGE_FIELDS: Record<string, string[]> = {
  testimonials: ["image", "videoPoster"],
  work: ["image"],
  affiliations: ["logo"],
  services: ["image"],
};
export function inlineImageSource(collection: string, id: string, field: string, value: unknown): string | undefined {
  if (typeof value === "string" && value.startsWith("data:image/") && /^[A-Za-z0-9_-]{1,80}$/.test(id)
      && INLINE_IMAGE_FIELDS[collection]?.includes(field)) {
    return `/api/inline-image/${collection}/${encodeURIComponent(id)}?f=${field}`;
  }
  return safeCardImage(value);
}
