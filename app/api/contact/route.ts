import { consumeQuota, readBoundedJson } from "@/lib/request-security";
import { enrollmentOpen, enrollmentEmailRequired } from "@/lib/enrollment";
import { getIntegrationOptions } from "@/lib/integrations";
import { enabled } from "@/lib/integration-config";
import { NextResponse } from "next/server";
import { z } from "zod";
import { FieldValue, type DocumentReference } from "firebase-admin/firestore";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";
import { getPage } from "@/lib/pages";
import { getCourse } from "@/lib/content";
import { sendWhatsAppLeadAlert } from "@/lib/whatsapp-lead-alert";

export const runtime = "nodejs";

const schema = z
  .object({
    source: z.enum(["contact", "guide", "footer", "course"]),
    intent: z.enum(["enrollment", "enquiry"]).optional().default("enquiry"),
    name: z.string().trim().max(80).optional().default(""),
    email: z.union([z.string().trim().email().max(120), z.literal("")]).optional().default(""),
    topic: z.string().trim().max(120).optional().default(""),
    message: z.string().trim().max(2000).optional().default(""),
    phone: z.string().trim().max(32).optional().default(""),
    courseSlug: z.string().trim().max(120).optional().default(""),
    city: z.string().trim().max(60).optional().default(""),
    level: z.string().trim().max(40).optional().default(""),
    website: z.string().max(200).optional().default(""), // honeypot
  })
  .superRefine((v, ctx) => {
    if (v.intent === "enrollment" && v.source !== "course") ctx.addIssue({ code: "custom", path: ["intent"], message: "Invalid enrollment request." });
    if (enrollmentEmailRequired(v.source,v.intent) && !v.email) ctx.addIssue({ code: "custom", path: ["email"], message: "Please enter your email." });
    if (v.source === "contact" || v.source === "course") {
      if (v.name.length < 2) ctx.addIssue({ code: "custom", path: ["name"], message: "Please enter your name." });
    }
    if (v.source === "contact" && v.message.length < 10) ctx.addIssue({ code: "custom", path: ["message"], message: "Please write a few words about what you need." });
    if (v.source === "course") {
      const digits = v.phone.replace(/\D/g, "");
      if (!/^[+\d\s()-]+$/.test(v.phone) || digits.length < 7 || digits.length > 15) ctx.addIssue({ code: "custom", path: ["phone"], message: "Please enter a valid WhatsApp number." });
      if (!/^[a-z0-9-]{1,120}$/.test(v.courseSlug)) ctx.addIssue({ code: "custom", path: ["courseSlug"], message: "Please choose a valid course." });
    }
  });

export async function POST(req: Request) {
  const input = await readBoundedJson(req, 16 * 1024);
  if (!input.ok) return NextResponse.json({ error: input.error }, { status: input.status });
  const body = input.value;
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 400 });
  const d = parsed.data;
  if (d.website) return NextResponse.json({ ok: true }); // bot: pretend success

  const quota = await consumeQuota("contact", req);
  if (!quota.allowed) return NextResponse.json({ error: quota.status === 429 ? "Too many requests. Please try again later." : "Messages are temporarily unavailable. Please try again later." }, { status: quota.status, headers: { "Retry-After": String(quota.retryAfter), "Cache-Control": "no-store" } });

  // Resolve the title on the server instead of trusting a submitted course name.
  const course = d.source === "course" ? await getCourse(d.courseSlug) : undefined;
  if (d.source === "course" && !course) return NextResponse.json({ error: "That course is no longer available." }, { status: 400 });
  if (d.intent === "enrollment" && !enrollmentOpen(course, await getPage("training"))) return NextResponse.json({ error: "Admissions for this course are currently closed. Please contact us for future availability." }, { status: 409 });
  const topic = d.source === "course" ? (d.topic || "Training") : d.topic;

  // 1) Save the lead (best effort), 2) email me (best effort). Succeed if either worked.
  let saved = false;
  let leadRef: DocumentReference | undefined;
  if (firebaseConfigured) {
    try {
      leadRef = await adminDb().collection("leads").add({
        source: d.source, ...(course ? { intent: d.intent } : {}), name: d.name, email: d.email, topic, message: d.message,
        phone: d.phone, city: d.city, level: d.level, courseSlug: course?.slug ?? "", courseTitle: course?.title ?? "", ...(course?.nextBatch ? { nextBatch: course.nextBatch } : {}),
        ...(course ? { whatsappAlertStatus: "pending" } : {}),
        status: "new", createdAt: FieldValue.serverTimestamp(),
      });
      saved = true;
    } catch (err) {
      console.error("lead save failed", err);
    }
  }

  // A course enquiry is only acknowledged after it is safely in the admin inbox.
  if (d.source === "course" && !saved) {
    return NextResponse.json({ error: firebaseConfigured ? "Couldn't save your enquiry. Please try again." : "Course enquiries are not available yet. Please try again later." }, { status: firebaseConfigured ? 502 : 503 });
  }

  const integrations=await getIntegrationOptions();
  const whatsappAlert = course && enabled(integrations,"whatsapp") ? sendWhatsAppLeadAlert({ name: d.name, phone: d.phone, courseTitle: course.title }) : null;
  let emailed = false;
  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO_EMAIL, from = process.env.CONTACT_FROM_EMAIL;
  if (enabled(integrations,"email") && key && to && from) {
    const clean = (v: string) => v.replace(/[\r\n]+/g, " ");
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          from, to, ...(d.email ? { reply_to: d.email } : {}),
          subject: clean(`New ${d.intent === "enrollment" ? "enrollment request" : d.source + " message"}${d.name ? ` from ${d.name}` : ""}`),
          text: `Source: ${d.source}\nRequest type: ${d.intent}\nName: ${d.name || "-"}\nEmail: ${d.email || "-"}\nWhatsApp: ${d.phone || "-"}\nTopic: ${topic || "-"}\nCourse: ${course?.title || "-"}\nCourse link: ${course ? `/training/${course.slug}` : "-"}\nCity: ${d.city || "-"}\nLevel: ${d.level || "-"}\n\n${d.message || "(no message)"}`,
        }),
      });
      emailed = res.ok;
      if (d.email) { try { await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(8000), body: JSON.stringify({ from, to: d.email, reply_to: to, subject: "Your message is received — Abdullah Naveed", text: `Hello ${d.name || "there"},\n\nThanks for your ${d.source === "course" ? "course enquiry" : "message"}. It has been received and I will reply soon. For anything urgent, WhatsApp: https://wa.me/923455322869\n\nAbdullah Naveed` }) }); } catch { console.error("auto-reply failed"); } }
      if (!res.ok) console.error("email alert failed", res.status);
    } catch (err) {
      console.error("email failed", err);
    }
  }

  if (leadRef) { try { await leadRef.update({emailAlertStatus: !enabled(integrations,"email") ? "disabled" : emailed ? "accepted" : key && to && from ? "failed" : "not_configured", ...(course && !enabled(integrations,"whatsapp") ? {whatsappAlertStatus:"disabled"} : {})}); } catch { console.error("Notification status save failed"); } }
  if (whatsappAlert && leadRef) {
    const whatsappAlertStatus = await whatsappAlert;
    try {
      await leadRef.update({ whatsappAlertStatus });
    } catch {
      console.error("Could not save WhatsApp alert status");
    }
  }

  if (!saved && !emailed) {
    const configured = firebaseConfigured || (enabled(integrations,"email") && key && to && from);
    return NextResponse.json(
      { error: configured ? "Couldn't send your message. Please try again." : "Messages can't be sent yet. Please try again later." },
      { status: configured ? 502 : 503 },
    );
  }
  return NextResponse.json({ ok: true });
}
