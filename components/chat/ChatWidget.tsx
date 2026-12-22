"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, Send, X } from "@/components/icons/FilledIcons";

type Msg = { role: "user" | "assistant"; content: string };
const defaultGreeting: Msg = {
  role: "assistant",
  content: "Hi! I'm the website assistant. Ask me about consulting, courses or hiring. I'm an AI, so for pricing or a personal reply, use the contact page.",
};

export function ChatWidget({name,welcome}:{name?:string;welcome?:string} = {}) {
  const greeting = useRef<Msg>({role:"assistant",content:welcome||defaultGreeting.content}).current;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([greeting]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.filter((m) => m !== greeting) }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setError(data.error ?? "Something went wrong. Please try again.");
      } else {
        setMessages((m) => [...m, { role: "assistant", content: data.reply! }]);
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open the website assistant"
          data-cta="chat-open"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-medium text-ink shadow-lg hover:bg-brand-dark hover:text-white"
        >
          <Bot size={18} aria-hidden="true" /> AI assistant
        </button>
      )}

      {open && (
        <section
          aria-label="Website assistant"
          className="fixed bottom-5 right-5 z-50 flex h-[min(560px,80svh)] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-panel bg-white shadow-2xl ring-1 ring-line"
        >
          <header className="flex items-center justify-between border-b border-line bg-navy px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">{name || "Website assistant"}</p>
              <p className="text-xs text-white/70">AI assistant · answers may be imperfect</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white/10">
              <X size={18} />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-card bg-brand px-3 py-2 text-ink" : "mr-auto max-w-[85%] rounded-card bg-card px-3 py-2 text-ink"}>
                <p className="whitespace-pre-wrap">{m.content}</p>
              </div>
            ))}
            {busy && <p className="text-xs text-muted">Typing…</p>}
            {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
            <div ref={endRef} />
          </div>

          <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              placeholder="Type your question"
              aria-label="Your question"
              className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2 text-sm"
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-ink disabled:opacity-50">
              <Send size={16} />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
