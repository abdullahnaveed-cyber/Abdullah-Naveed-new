import { trackEvent } from "@/lib/track-event";
export type Status = "idle" | "sending" | "done" | "error";

export async function send(payload: Record<string, string>) {
  const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok !== true) throw new Error(data.error ?? "Something went wrong. Please try again.");
  if (data.ok && !payload.website) trackEvent(payload.source === "course" ? payload.intent === "enrollment" ? "enrollment_requested" : "course_enquiry" : payload.source === "guide" ? "guide_request" : payload.source === "footer" ? "newsletter_signup" : payload.topic === "Event Invitation" ? "event_invitation" : "generate_lead");
}
