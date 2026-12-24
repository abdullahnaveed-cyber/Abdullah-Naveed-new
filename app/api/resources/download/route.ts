import { NextResponse } from "next/server";
import { z } from "zod";
import { getResourceBySlugOrId, resourceToken } from "@/lib/resources";
import { consumeQuota, readBoundedJson } from "@/lib/request-security";
import { saveResourceLeadAndSubscriber, emailResourceDownload } from "@/lib/resource-delivery";
export const runtime = "nodejs";
// Free-download automation (2026-12-25): lead + subscriber saved, download
// link returned immediately for on-screen auto-download, and the watermarked
// copy is emailed via Resend when RESEND_API_KEY + CONTACT_FROM_EMAIL are
// configured. Email is never claimed as sent when it was not.
const schema = z.object({ id: z.string().max(120), name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(120), phone: z.string().trim().max(32).optional().default(""), website: z.string().max(200).optional().default("") });
export async function POST(req: Request) {
  const input = await readBoundedJson(req, 8192); if (!input.ok) return NextResponse.json({ error: input.error }, { status: input.status });
  const p = schema.safeParse(input.value); if (!p.success) return NextResponse.json({ error: "Please check your name and email." }, { status: 400 });
  if (p.data.website) return NextResponse.json({ ok: true, downloadUrl: "/resources", message: "Thanks." });
  const quota = await consumeQuota("resource", req); if (!quota.allowed) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: quota.status });
  // Accept the resource id OR its slug (detail pages link by slug).
  const r = await getResourceBySlugOrId(p.data.id);
  if (!r || !r.published || !(r.filePath || r.externalUrl)) return NextResponse.json({ error: "This resource is not available yet." }, { status: 404 });
  const { leadSaved, subscriberSaved } = await saveResourceLeadAndSubscriber({ resource: r, name: p.data.name, email: p.data.email, phone: p.data.phone });
  const downloadUrl = `/api/resources/file?id=${encodeURIComponent(r.id)}&token=${resourceToken(r.id, { name: p.data.name, email: p.data.email })}`;
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/+$/, "");
  const emailStatus = await emailResourceDownload({ resource: r, name: p.data.name, email: p.data.email, phone: p.data.phone, downloadUrl: origin + downloadUrl });
  const message = emailStatus === "sent"
    ? "Your download is starting now. A copy has also been emailed to you. The link works for 1 hour."
    : "Your download is starting now. The link works for 1 hour.";
  return NextResponse.json({ ok: true, downloadUrl, message, emailStatus, leadSaved, subscriberSaved });
}
