import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { askAi, type AiMessage, type AiProviderId } from "@/lib/ai-assistant";
import { consumeQuota } from "@/lib/request-security";
export const dynamic = "force-dynamic";
// Admin-only AI chat. Keys stay server-side; nothing is stored.
export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "admin only" }, { status: 401 });
  const quota = await consumeQuota("chat", req);
  if (!quota.allowed) return NextResponse.json({ error: "Too many AI requests. Please wait a few minutes." }, { status: 429 });
  const body = await req.json().catch(() => null) as { provider?: string; messages?: AiMessage[] } | null;
  const provider = body?.provider as AiProviderId;
  if (!["openai", "gemini", "anthropic"].includes(provider))
    return NextResponse.json({ error: "Choose a provider: ChatGPT, Gemini or Claude." }, { status: 400 });
  const messages = (body?.messages ?? []).filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim());
  if (!messages.length) return NextResponse.json({ error: "Write a message first." }, { status: 400 });
  try {
    const out = await askAi(provider, messages);
    if (!out.text.trim()) return NextResponse.json({ error: "The provider returned an empty reply. Try again." }, { status: 502 });
    return NextResponse.json({ ok: true, text: out.text, model: out.model });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "AI request failed." }, { status: 502 });
  }
}
