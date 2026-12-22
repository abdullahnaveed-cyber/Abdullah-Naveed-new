import { NextResponse } from "next/server";
import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";
import { getResource, resourceToken } from "@/lib/resources";
import { consumeQuota, readBoundedJson } from "@/lib/request-security";
export const runtime = "nodejs";
const schema = z.object({ id: z.string().max(80), name: z.string().trim().min(2).max(80), email: z.string().trim().email().max(120), phone: z.string().trim().max(32).optional().default(""), website: z.string().max(200).optional().default("") });
export async function POST(req: Request) {
  const input = await readBoundedJson(req, 8192); if (!input.ok) return NextResponse.json({ error: input.error }, { status: input.status });
  const p = schema.safeParse(input.value); if (!p.success) return NextResponse.json({ error: "Please check your name and email." }, { status: 400 });
  if (p.data.website) return NextResponse.json({ ok: true, downloadUrl: "/resources", message: "Thanks." });
  const quota = await consumeQuota("resource", req); if (!quota.allowed) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: quota.status });
  const r = await getResource(p.data.id);
  if (!r || !r.published || !(r.filePath || r.externalUrl)) return NextResponse.json({ error: "This resource is not available yet." }, { status: 404 });
  if (firebaseConfigured) { try { await adminDb().collection("leads").add({ source: "resource", name: p.data.name, email: p.data.email, phone: p.data.phone, topic: `Resource: ${r.title}`.slice(0,120), message: "", courseSlug: "", courseTitle: "", status: "new", createdAt: FieldValue.serverTimestamp() }); } catch { console.error("resource lead save failed"); } }
  // Email delivery is env-gated in the contact flow; download is on-screen here, never claim an email was sent.
  return NextResponse.json({ ok: true, downloadUrl: `/api/resources/file?id=${encodeURIComponent(r.id)}&token=${resourceToken(r.id)}`, message: "Your download is ready. The link works for 1 hour." });
}
