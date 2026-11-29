import { NextResponse } from "next/server";
import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";

export const runtime = "nodejs";

const schema = z
  .object({
    source: z.enum(["contact", "guide", "footer"]),
    name: z.string().trim().max(80).optional().default(""),
    email: z.string().trim().email().max(120),
    topic: z.string().trim().max(40).optional().default(""),
    message: z.string().trim().max(2000).optional().default(""),
    website: z.string().max(200).optional().default(""), // honeypot
  })
  .superRefine((v, ctx) => {
    if (v.source !== "contact") return;
    if (v.name.length < 2) ctx.addIssue({ code: "custom", path: ["name"], message: "Please enter your name." });
    if (v.message.length < 10) ctx.addIssue({ code: "custom", path: ["message"], message: "Please write a few words about what you need." });
  });

// Basic in-memory limiter: 5 requests per 10 minutes per IP.
// On serverless each instance has its own memory, so treat this as a first layer only.
const hits = new Map<string, { n: number; reset: number }>();
function limited(ip: string) {
  const now = Date.now();
  for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const cur = hits.get(ip);
  if (!cur) { hits.set(ip, { n: 1, reset: now + 10 * 60_000 }); return false; }
  cur.n += 1;
  return cur.n > 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 400 });
  const d = parsed.data;
  if (d.website) return NextResponse.json({ ok: true }); // bot: pretend success

  // 1) Save the lead (best effort), 2) email me (best effort). Succeed if either worked.
  let saved = false;
  if (firebaseConfigured) {
    try {
      await adminDb().collection("leads").add({
        source: d.source, name: d.name, email: d.email, topic: d.topic, message: d.message,
        status: "new", createdAt: FieldValue.serverTimestamp(),
      });
      saved = true;
    } catch (err) {
      console.error("lead save failed", err);
    }
  }

  let emailed = false;
  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO_EMAIL, from = process.env.CONTACT_FROM_EMAIL;
  if (key && to && from) {
    const clean = (v: string) => v.replace(/[\r\n]+/g, " ");
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from, to, reply_to: d.email,
          subject: clean(`New ${d.source} message${d.name ? ` from ${d.name}` : ""}`),
          text: `Source: ${d.source}\nName: ${d.name || "-"}\nEmail: ${d.email}\nTopic: ${d.topic || "-"}\n\n${d.message || "(no message)"}`,
        }),
      });
      emailed = res.ok;
    } catch (err) {
      console.error("email failed", err);
    }
  }

  if (!saved && !emailed) {
    const configured = firebaseConfigured || (key && to && from);
    return NextResponse.json(
      { error: configured ? "Couldn't send your message. Please try again." : "Messages can't be sent yet. Please try again later." },
      { status: configured ? 502 : 503 },
    );
  }
  return NextResponse.json({ ok: true });
}
