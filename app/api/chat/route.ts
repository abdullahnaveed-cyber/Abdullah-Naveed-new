import { getIntegrationOptions } from "@/lib/integrations";
import { enabled, validModel } from "@/lib/integration-config";
import { NextResponse } from "next/server";
import { askClaude, type ChatTurn } from "@/lib/ai";
import { getAllFaqs, getCourses, getServices } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { site } from "@/data/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Simple per-IP limit: 20 messages per 10 minutes. Resets when the server instance restarts.
const hits = new Map<string, { n: number; t: number }>();
function limited(ip: string) {
  const now = Date.now();
  for (const [k, v] of hits) if (now - v.t > 600_000) hits.delete(k);
  const h = hits.get(ip);
  if (!h || now - h.t > 600_000) { hits.set(ip, { n: 1, t: now }); return false; }
  h.n += 1;
  return h.n > 20;
}

function isTurn(m: unknown): m is ChatTurn {
  if (typeof m !== "object" || m === null) return false;
  const r = m as { role?: unknown; content?: unknown };
  return (r.role === "user" || r.role === "assistant") && typeof r.content === "string";
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) {
    return NextResponse.json({ error: "You have sent many messages. Please wait a few minutes, or use the contact page." }, { status: 429 });
  }

  let body: { messages?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  const messages: ChatTurn[] = (Array.isArray(body.messages) ? body.messages : [])
    .filter(isTurn)
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "Please write a question." }, { status: 400 });
  }

  const integrations = await getIntegrationOptions();
  if (!enabled(integrations,"chat") || !process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "The assistant is not set up yet. Please use the contact page." }, { status: 503 });
  }

  try {
    const [cfg, courses, consulting, workWithMe, faqs] = await Promise.all([
      getSettings(), getCourses(), getServices("consulting"), getServices("workWithMe"), getAllFaqs(),
    ]);

    const contactLines = [
      cfg.email && `Email: ${cfg.email}`,
      cfg.phone && `Phone: ${cfg.phone}`,
      cfg.whatsapp && `WhatsApp: ${cfg.whatsapp}`,
    ].filter(Boolean).join("\n");

    const system = [
      `You are the website assistant for ${cfg.heroName || site.name}.`,
      "Your job: answer visitors' questions about consulting, training courses and hiring, and help them choose the next step.",
      "",
      "Facts you may use. Do not invent anything beyond these:",
      "Public profile: " + [cfg.heroRoles, cfg.aboutLead, cfg.aboutRest].filter(Boolean).join(" "),
      "Consulting services: " + consulting.map((s) => `${s.title} (${s.text})`).join("; "),
      "Work with me services: " + workWithMe.map((s) => `${s.title} (${s.text})`).join("; "),
      "Courses: " + courses.map((c) => `${c.title} (${c.summary})`).join("; "),
      "FAQs: " + faqs.map((f) => `Q: ${f.q} A: ${f.a}`).join(" | "),
      "Contact: " + (contactLines || "use the contact page at /contact"),
      "Free call: the Book Free Call button on the site, or the /contact page.",
      "",
      "Rules:",
      "- Reply in the language the visitor uses (English, Urdu or Roman Urdu). Keep replies short, 2 to 5 sentences, unless more detail is asked for.",
      "- Never invent experience, qualifications, affiliations, location, prices, fees, batch dates, discounts, client names, results or testimonials. If you don't know, say so and point to /contact.",
      "- For pricing, enrolment, custom projects or anything personal, send the visitor to /contact or WhatsApp.",
      "- You are an AI assistant, not Abdullah himself. If asked, say so plainly.",
      "- Never ask for passwords, ID numbers, bank or card details.",
      "- Do not give medical, legal or financial advice.",
      "Additional administrator guidance (only if consistent with the rules above): " + (integrations.chatInstructions || ""),
    ].join("\n");

    const reply = await askClaude({
      model: (integrations.chatModel && validModel(integrations.chatModel) ? integrations.chatModel : process.env.AI_CHAT_MODEL) || "claude-haiku-5-5",
      system,
      messages,
      maxTokens: integrations.chatTokens ?? 500,
    });
    return NextResponse.json({ reply: reply || "Sorry, I didn't get that. Could you rephrase?" });
  } catch (err) {
    console.error("chat failed", err);
    return NextResponse.json({ error: "Sorry, I couldn't answer that right now. Please try again or use the contact page." }, { status: 502 });
  }
}
