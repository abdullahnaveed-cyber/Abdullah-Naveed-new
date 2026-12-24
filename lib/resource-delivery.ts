// Free-download automation (2026-12-25 feedback) — server only.
//
// When a visitor submits the resource / Starter Guide form (name, email,
// WhatsApp), the download route:
//   1. saves a lead (Firestore "leads", source "resource", topic = resource
//      title) — visible in Admin > Leads, filter Source = resource;
//   2. saves/merges a subscriber record (Firestore "newsletterSubscribers",
//      keyed by email hash, status "resource-lead" for new records so no
//      newsletter campaign is sent without separate confirmation; an
//      existing active/unsubscribed status is never overwritten);
//   3. returns a 1-hour download link immediately, so the file downloads on
//      screen (watermarked copy) even if email is not configured;
//   4. emails the visitor their watermarked copy (attachment when the file
//      is an uploaded PDF up to 15 MB) plus the download link via Resend,
//      ONLY when RESEND_API_KEY + CONTACT_FROM_EMAIL are set and the admin
//      email integration is enabled. If not configured, nothing is sent and
//      the response says so honestly (emailStatus: "not_configured");
//   5. notifies the admin at CONTACT_TO_EMAIL when configured.
import { createHash } from "crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, firebaseConfigured } from "./firebase-admin";
import { downloadBookFile } from "./books-storage";
import { stampPdfOrOriginal } from "./pdf-watermark";
import { getIntegrationOptions } from "./integrations";
import { enabled } from "./integration-config";
import type { Resource } from "./resources";

export type EmailStatus = "sent" | "not_configured" | "disabled" | "failed";

const clean = (v: string) => v.replace(/[\r\n]+/g, " ").trim();

export async function saveResourceLeadAndSubscriber(input: {
  resource: Resource;
  name: string;
  email: string;
  phone: string;
}): Promise<{ leadSaved: boolean; subscriberSaved: boolean }> {
  if (!firebaseConfigured) return { leadSaved: false, subscriberSaved: false };
  const { resource: r, name, email, phone } = input;
  let leadSaved = false;
  let subscriberSaved = false;
  try {
    await adminDb().collection("leads").add({
      source: "resource",
      name, email, phone,
      topic: `Resource: ${r.title}`.slice(0, 120),
      resourceId: r.id, resourceTitle: r.title, resourceSlug: r.slug || "",
      message: "", courseSlug: "", courseTitle: "",
      status: "new", createdAt: FieldValue.serverTimestamp(),
    });
    leadSaved = true;
  } catch { console.error("resource lead save failed"); }
  try {
    const ref = adminDb().collection("newsletterSubscribers")
      .doc(createHash("sha256").update(email.toLowerCase()).digest("hex"));
    await adminDb().runTransaction(async (tx) => {
      const old = (await tx.get(ref)).data();
      tx.set(ref, {
        email: email.toLowerCase(), name, phone,
        source: "resource-download",
        lastResourceId: r.id, lastResourceTitle: r.title,
        lastDownloadAt: Date.now(),
        // Never overwrite an existing newsletter status (active/pending/
        // unsubscribed). New resource leads are NOT newsletter-active.
        ...(old?.status ? {} : { status: "resource-lead", requestedAt: Date.now() }),
      }, { merge: true });
    });
    subscriberSaved = true;
  } catch { console.error("resource subscriber save failed"); }
  return { leadSaved, subscriberSaved };
}

async function sendResend(body: Record<string, unknown>, key: string): Promise<boolean> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch { return false; }
}

export async function emailResourceDownload(input: {
  resource: Resource;
  name: string;
  email: string;
  phone: string;
  downloadUrl: string; // absolute URL, 1-hour token link
}): Promise<EmailStatus> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const adminTo = process.env.CONTACT_TO_EMAIL;
  if (!key || !from) return "not_configured";
  if (!enabled(await getIntegrationOptions(), "email")) return "disabled";
  const { resource: r, name, email, phone, downloadUrl } = input;

  // Attach the watermarked copy when the resource is an uploaded PDF.
  let attachments: Array<{ filename: string; content: string }> | undefined;
  if (r.filePath) {
    const buf = await downloadBookFile(r.filePath).catch(() => null);
    if (buf && buf.length <= 15 * 1024 * 1024 && buf.subarray(0, 5).toString("latin1") === "%PDF-") {
      const { buf: stamped } = await stampPdfOrOriginal(buf, {
        recipient: `${name} <${email}>`,
      });
      const filename = `${(r.title || "resource").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "resource"}.pdf`;
      attachments = [{ filename, content: stamped.toString("base64") }];
    }
  }

  const sent = await sendResend({
    from, to: email, ...(adminTo ? { reply_to: adminTo } : {}),
    subject: clean(`Your free download: ${r.title} — Abdullah Naveed`),
    text: `Hello ${name},\n\nThank you for downloading "${r.title}".\n\n${attachments ? "Your personal copy is attached to this email. " : ""}You can also download it here (link works for 1 hour):\n${downloadUrl}\n\nThis copy is watermarked with your name and email — please do not share it. If the link expires, submit the form again on the website for a fresh link.\n\n© Abdullah Naveed`,
    ...(attachments ? { attachments } : {}),
  }, key);

  if (adminTo) {
    await sendResend({
      from, to: adminTo, reply_to: email,
      subject: clean(`New free download: ${r.title} — ${name}`),
      text: `Resource: ${r.title}\nName: ${name}\nEmail: ${email}\nWhatsApp: ${phone || "-"}\n\nSaved in Admin > Leads (Source: resource). Subscriber record updated in Firestore (newsletterSubscribers).`,
    }, key);
  }
  return sent ? "sent" : "failed";
}
