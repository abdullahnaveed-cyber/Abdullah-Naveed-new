import { testimonialVideo } from "./testimonial-video";
// Keep the public reader and admin visibility badges in agreement.
export function testimonialStatus(record: Record<string, unknown>): "hidden" | "incomplete" | "visible" {
  if (record.hidden === true) return "hidden";
  if (typeof record.name !== "string" || !record.name.trim() || (!(typeof record.quote === "string" && record.quote.trim()) && !testimonialVideo(record.videoUrl))) return "incomplete";
  return "visible";
}
