import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";
import { consumeQuota } from "@/lib/request-security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Service Finder optional lead capture: only saved when the visitor leaves
// name + WhatsApp on the result. Anonymous completions are not stored.
const STAGES = ["new", "growth", "team"];
const CHALLENGES = ["customers", "brand", "store", "manual", "ads"];
const NEEDS = ["guidance", "done", "train"];

export async function POST(req: Request) {
  const quota = await consumeQuota("contact", req);
  if (!quota.allowed) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: quota.status });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Please check the form." }, { status: 400 }); }
  if (String(body.website ?? "").trim()) return NextResponse.json({ ok: true }); // honeypot
  const name = String(body.name ?? "").trim().slice(0, 80);
  const phone = String(body.phone ?? "").trim().slice(0, 32);
  const stage = String(body.stage ?? ""), challenge = String(body.challenge ?? ""), need = String(body.need ?? "");
  const recommendation = String(body.recommendation ?? "").trim().slice(0, 160);
  const answers = String(body.answers ?? "").trim().slice(0, 600);
  if (name.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  const digits = phone.replace(/\D/g, "");
  if (!/^[+\d\s()-]+$/.test(phone) || digits.length < 7 || digits.length > 15)
    return NextResponse.json({ error: "Please enter a valid WhatsApp number." }, { status: 400 });
  if (!STAGES.includes(stage) || !CHALLENGES.includes(challenge) || !NEEDS.includes(need))
    return NextResponse.json({ error: "Please complete the finder first." }, { status: 400 });
  if (!firebaseConfigured) return NextResponse.json({ error: "Not available yet. Please use WhatsApp instead." }, { status: 503 });
  try {
    await adminDb().collection("leads").add({
      source: "service-finder", intent: "enquiry", topic: "Service Finder",
      name, phone, email: "",
      message: `${answers} Recommended service: ${recommendation}`.trim(),
      serviceFinder: { stage, challenge, need, recommendation },
      whatsappAlertStatus: "pending", status: "new",
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch {
    return NextResponse.json({ error: "Couldn't save. Please use WhatsApp instead." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
