"use client";
import { useRef, useState } from "react";
type Provider = { id: string; label: string; envKey: string; altEnvKey: string; modelEnv: string; model: string; connected: boolean; keyHelp: string };
type Msg = { role: "user" | "assistant"; content: string; provider?: string };
const QUICK = [
  { label: "Blog article draft", prompt: "Write a blog article draft (title, intro, 4-5 headings with short paragraphs, conclusion) on this topic: " },
  { label: "FAQ generator", prompt: "Write 6 FAQs with short answers for this page/course: " },
  { label: "Course description", prompt: "Write a course description (summary, who it is for, what students will learn in bullets) for: " },
  { label: "Book description", prompt: "Write a selling book description (hook, what is inside, who should read it) for my book: " },
  { label: "Social caption", prompt: "Write 3 social media captions (LinkedIn + Instagram style, with hashtags) for: " },
  { label: "SEO title & meta", prompt: "Write 3 SEO title options (under 60 characters) and a meta description (under 155 characters) for this page: " },
  { label: "Enquiry reply draft", prompt: "Draft a polite WhatsApp/email reply to this admission enquiry: " },
];
const btn = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:opacity-50";
export function AiAssistantClient({ providers }: { providers: Provider[] }) {
  const [provider, setProvider] = useState(providers.find(p => p.connected)?.id ?? providers[0]?.id ?? "openai");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(-1);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const current = providers.find(p => p.id === provider);
  async function send() {
    const text = input.trim(); if (!text || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next); setInput(""); setBusy(true); setError("");
    try {
      const res = await fetch("/api/admin/ai-assistant", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, messages: next.map(m => ({ role: m.role, content: m.content })) }) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) throw new Error(out.error ?? "AI request failed.");
      setMessages([...next, { role: "assistant", content: out.text, provider: `${current?.label} · ${out.model}` }]);
    } catch (e) { setError(e instanceof Error ? e.message : "AI request failed."); }
    finally { setBusy(false); }
  }
  return <div className="grid gap-5">
    <section className="rounded-2xl border border-[#e5e5e8] bg-white p-5">
      <h2 className="text-base font-bold">Providers</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {providers.map(p => <button key={p.id} type="button" onClick={() => setProvider(p.id)} aria-pressed={provider === p.id}
          className={`rounded-xl border p-4 text-left ${provider === p.id ? "border-[#cc991d] bg-[#fff8e1]" : "border-[#e3e3e3] bg-white"}`}>
          <p className="text-sm font-bold">{p.label}</p>
          <p className="mt-1 text-xs text-[#616161]">Model: {p.model}</p>
          <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${p.connected ? "bg-[#e2f2e4] text-[#1c6b2a]" : "bg-[#fdeceb] text-[#8c1d18]"}`}>{p.connected ? "Connected" : "Key missing"}</span>
          {!p.connected && <p className="mt-2 text-xs leading-relaxed text-[#616161]">Vercel env mein <code className="font-bold">{p.envKey}</code>{p.altEnvKey ? <> (ya <code className="font-bold">{p.altEnvKey}</code>)</> : null} add karo, phir redeploy. Key yahan se milegi: {p.keyHelp}. Key chat mein kabhi mat bhejna.</p>}
        </button>)}
        <div className="rounded-xl border border-dashed border-[#c9cccf] bg-[#f6f6f7] p-4">
          <p className="text-sm font-bold">Muse (via Dash chat)</p>
          <p className="mt-1 text-xs leading-relaxed text-[#616161]">Muse ka koi plugin website backend ke andar embed nahi hota — Dash (Muse) tumharay saath chat mein kaam karta hai, jaisay abhi. Backend ke andar ChatGPT, Gemini aur Claude tumhari apni API keys se chalenge.</p>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-[#616161]">Cost note: har provider tumharay apnay account se bill karega. Free tiers har provider ke alag hotay hain aur badaltay rehtay hain — pricing provider ki website par check kar lena. Model badalna ho to Vercel env mein {providers.map(p => p.modelEnv).join(" / ")} set kar do.</p>
    </section>
    <section className="rounded-2xl border border-[#e5e5e8] bg-white p-5">
      <h2 className="text-base font-bold">Quick actions</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK.map(q => <button key={q.label} type="button" className={`${btn} border border-[#c9cccf] bg-white hover:bg-[#f6f6f7]`}
          onClick={() => { setInput(q.prompt); inputRef.current?.focus(); }}>{q.label}</button>)}
      </div>
      <div className="mt-5 grid max-h-[32rem] gap-3 overflow-y-auto" aria-live="polite">
        {messages.length === 0 && <p className="text-sm text-[#616161]">Provider choose karo, quick action dabao ya apna sawal likho. Jawab copy kar ke Blog / Courses / Books / FAQs mein paste kar sakte ho — AI kuch bhi khud publish nahi karega.</p>}
        {messages.map((m, i) => <div key={i} className={`rounded-xl p-4 text-sm leading-relaxed ${m.role === "user" ? "ml-auto max-w-[85%] bg-[#fff3d6]" : "mr-auto max-w-[92%] bg-[#f6f6f7]"}`}>
          {m.provider && <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#7a5c0f]">{m.provider}</p>}
          <p className="whitespace-pre-wrap break-words">{m.content}</p>
          {m.role === "assistant" && <button type="button" className="mt-2 text-xs font-bold text-[#7a5c0f] underline underline-offset-4"
            onClick={async () => { try { await navigator.clipboard.writeText(m.content); setCopied(i); setTimeout(() => setCopied(-1), 2000); } catch { /* clipboard unavailable */ } }}>
            {copied === i ? "Copied" : "Copy"}</button>}
        </div>)}
        {busy && <p className="text-sm text-[#616161]">{current?.label} soch raha hai…</p>}
      </div>
      {error && <p role="alert" className="mt-3 rounded-xl border border-[#f3c2bf] bg-[#fdeceb] p-3 text-sm font-semibold text-[#8c1d18]">{error}</p>}
      <div className="mt-4 grid gap-3">
        <label className="grid gap-1.5 text-sm font-medium">Message to {current?.label}
          <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)} rows={4} maxLength={6000}
            placeholder="Maslan: Graphic Design with AI course ke liye description likho, beginners ke liye…"
            className="w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2.5 text-sm focus:border-[#005bd3] focus:outline-none"
            onKeyDown={e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} /></label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={send} disabled={busy || !input.trim()} className={`${btn} bg-[#cc991d] px-[18px] text-[#2b2103] hover:bg-[#7a5c0f] hover:text-white`}>{busy ? "Sending…" : "Send"}</button>
          {messages.length > 0 && <button type="button" onClick={() => { setMessages([]); setError(""); }} className={`${btn} border border-[#c9cccf] bg-white`}>Clear chat</button>}
        </div>
        <p className="text-xs text-[#616161]">Chat sirf is session mein rehti hai, server par save nahi hoti. Ctrl+Enter se bhi bhej sakte ho.</p>
      </div>
    </section>
  </div>;
}
