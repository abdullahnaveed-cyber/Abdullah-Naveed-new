// Admin AI Assistant — server only. Keys come from Vercel env vars, never
// from chat, code or the browser. No fake responses: a missing key returns
// a clear setup message. Chat content is not stored server-side.
export type AiProviderId = "openai" | "gemini" | "anthropic";
export const AI_PROVIDERS: { id: AiProviderId; label: string; envKey: string; altEnvKey?: string; modelEnv: string; defaultModel: string; keyHelp: string }[] = [
  { id: "openai", label: "ChatGPT (OpenAI)", envKey: "OPENAI_API_KEY", modelEnv: "OPENAI_MODEL", defaultModel: "gpt-4o-mini", keyHelp: "platform.openai.com > API keys" },
  { id: "gemini", label: "Gemini (Google AI)", envKey: "GEMINI_API_KEY", altEnvKey: "GOOGLE_GENERATIVE_AI_API_KEY", modelEnv: "GEMINI_MODEL", defaultModel: "gemini-2.0-flash", keyHelp: "aistudio.google.com > Get API key" },
  { id: "anthropic", label: "Claude (Anthropic)", envKey: "ANTHROPIC_API_KEY", modelEnv: "ANTHROPIC_MODEL", defaultModel: "claude-sonnet-4-5", keyHelp: "console.anthropic.com > API keys" },
];
const keyFor = (id: AiProviderId) => {
  const p = AI_PROVIDERS.find(x => x.id === id)!;
  return process.env[p.envKey] || (p.altEnvKey ? process.env[p.altEnvKey] : "") || "";
};
export function aiProviderStatus() {
  return AI_PROVIDERS.map(p => ({
    id: p.id, label: p.label, envKey: p.envKey, altEnvKey: p.altEnvKey ?? "",
    modelEnv: p.modelEnv, model: process.env[p.modelEnv] || p.defaultModel,
    connected: Boolean(keyFor(p.id)), keyHelp: p.keyHelp,
  }));
}
export type AiMessage = { role: "user" | "assistant"; content: string };
const SYSTEM = "You are a writing assistant inside Abdullah Naveed's website admin. He is a brand strategy & AI marketing consultant and trainer in Karachi, Pakistan. Help with blog drafts, FAQs, course/book descriptions, social captions, SEO titles/meta and enquiry reply drafts. Be practical and concise. Never invent prices, results, testimonials or statistics — use placeholders like [fee] when data is missing. Reply in the language the user writes in (English or Roman Urdu mix).";

export async function askAi(provider: AiProviderId, messages: AiMessage[]): Promise<{ text: string; model: string }> {
  const p = AI_PROVIDERS.find(x => x.id === provider);
  if (!p) throw new Error("Unknown provider.");
  const key = keyFor(provider);
  if (!key) throw new Error(`${p.label} is not connected yet. Add ${p.envKey} in Vercel > Project > Settings > Environment Variables (Production), then redeploy. Get the key from ${p.keyHelp}. Never paste the key in chat.`);
  const model = process.env[p.modelEnv] || p.defaultModel;
  const clean = messages.slice(-12).map(m => ({ role: m.role, content: m.content.slice(0, 6000) }));
  const timeout = AbortSignal.timeout(60000);
  if (provider === "openai") {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST", signal: timeout,
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, max_tokens: 1500, messages: [{ role: "system", content: SYSTEM }, ...clean] }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`OpenAI error (${res.status}). Check the key, model (${model}) and billing on your OpenAI account.`);
    return { text: data?.choices?.[0]?.message?.content ?? "", model };
  }
  if (provider === "gemini") {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST", signal: timeout,
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: clean.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: 1500 },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Gemini error (${res.status}). Check the key, model (${model}) and quota on your Google AI account.`);
    const text = (data?.candidates?.[0]?.content?.parts ?? []).map((x: { text?: string }) => x.text ?? "").join("");
    return { text, model };
  }
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", signal: timeout,
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
    body: JSON.stringify({ model, max_tokens: 1500, system: SYSTEM, messages: clean }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Claude error (${res.status}). Check the key, model (${model}) and billing on your Anthropic account.`);
  const text = (data?.content ?? []).filter((b: { type?: string }) => b.type === "text").map((b: { text?: string }) => b.text ?? "").join("");
  return { text, model };
}
