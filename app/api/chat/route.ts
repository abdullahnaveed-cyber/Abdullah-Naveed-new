import { consumeQuota, readBoundedJson } from "@/lib/request-security";
import { getPage } from "@/lib/pages";
import { getHomeLayout } from "@/lib/home-layout";
import { getIntegrationOptions } from "@/lib/integrations";
import { enabled, validModel } from "@/lib/integration-config";
import { NextResponse } from "next/server";
import { askClaude, type ChatTurn } from "@/lib/ai";
import { getFaqs, getCourses, getServices } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { site } from "@/data/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isTurn(m: unknown): m is ChatTurn {
  if (typeof m !== "object" || m === null) return false;
  const r = m as { role?: unknown; content?: unknown };
  return (r.role === "user" || r.role === "assistant") && typeof r.content === "string";
}

export async function POST(req: Request) {
  const input = await readBoundedJson(req, 48 * 1024);
  if (!input.ok) return NextResponse.json({error:input.error},{status:input.status});
  const body = input.value;
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({error:"Invalid request."},{status:400});
  const raw = body as {messages?:unknown};

  const messages: ChatTurn[] = (Array.isArray(raw.messages) ? raw.messages : [])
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

  const quota = await consumeQuota("chat", req);
  if (!quota.allowed) return NextResponse.json({error:quota.status === 429 ? "The assistant has reached its request limit. Please try later or use the contact page." : "The assistant is temporarily unavailable. Please use the contact page."},{status:quota.status,headers:{"Retry-After":String(quota.retryAfter),"Cache-Control":"no-store"}});

  try {
    const [cfg, trainingPage, consultingPage, workPage, layout] = await Promise.all([
      getSettings(), getPage("training"), getPage("consulting"), getPage("work-with-me"), getHomeLayout(),
    ]);
    const [courses, consulting, workWithMe, homeFaqs, consultingFaqs, trainingFaqs] = await Promise.all([
      trainingPage?.visible !== false ? getCourses() : [], consultingPage?.visible !== false ? getServices("consulting") : [], workPage?.visible !== false ? getServices("workWithMe") : [],
      layout.some(s=>s.key === "faq" && s.visible) ? getFaqs("home") : [], consultingPage?.visible !== false ? getFaqs("consulting") : [], trainingPage?.visible !== false ? getFaqs("training") : [],
    ]);
    const faqs = [...new Map([...homeFaqs,...consultingFaqs,...trainingFaqs].map(f=>[f.q,f])).values()];
    // Bound prompt size even after bulk FAQ imports. Private SEO FAQs never enter this reader.
    const bounded = (v: string, max: number) => v.slice(0,max);
    const relevantFaqs = faqs.filter(f=>f.q.trim() && f.a.trim()).slice(0,30);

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
      "Public profile: " + bounded([cfg.heroRoles, cfg.aboutLead, cfg.aboutRest].filter(Boolean).join(" "), 2000),
      "Consulting services: " + bounded(consulting.slice(0,30).map((s) => `${s.title} (${s.text})`).join("; "), 3000),
      "Work with me services: " + bounded(workWithMe.slice(0,30).map((s) => `${s.title} (${s.text})`).join("; "), 3000),
      "Courses: " + bounded(courses.slice(0,30).map((c) => `${c.title} (${c.summary})`).join("; "), 3000),
      "FAQs: " + bounded(relevantFaqs.map((f) => `Q: ${f.q} A: ${f.a}`).join(" | "), 5000),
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
      "Additional administrator guidance (only if consistent with the rules above): " + bounded(integrations.chatInstructions || "", 2000),
    ].join("\n");

    const reply = await askClaude({
      model: (integrations.chatModel && validModel(integrations.chatModel) ? integrations.chatModel : process.env.AI_CHAT_MODEL) || "claude-haiku-5-5",
      system,
      messages,
      maxTokens: integrations.chatTokens ?? 500,
    });
    return NextResponse.json({ reply: reply || "Sorry, I didn't get that. Could you rephrase?" });
  } catch (err) {
    console.error("chat failed");
    return NextResponse.json({ error: "Sorry, I couldn't answer that right now. Please try again or use the contact page." }, { status: 502 });
  }
}
