"use client";
import { useState, type FormEvent } from "react";
import { Send, X } from "@/components/icons/FilledIcons";

import { SocialBrandIcon } from "@/components/icons/SocialBrandIcon";

// Click the button: a small chat box opens. The visitor types, and the message opens in WhatsApp.
export function WhatsAppFloat({ href, iconAsset }: { href: string; iconAsset?: string }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");

  function send(e: FormEvent) {
    e.preventDefault();
    const text = msg.trim() || "Hi, I'd like to know more.";
    window.open(`${href}${href.includes("?") ? "&" : "?"}text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    setMsg("");
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Chat with me on WhatsApp"
        data-cta="whatsapp-float"
        className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-[#06351b] shadow-lg hover:brightness-95"
      >
        <SocialBrandIcon id="whatsapp" asset={iconAsset} size={20} />
        <span className="hidden sm:inline">WhatsApp</span>
      </button>
    );
  }

  return (
    <section aria-label="WhatsApp chat" className="fixed bottom-5 left-5 z-50 w-[min(340px,calc(100vw-2.5rem))] overflow-hidden rounded-panel bg-white shadow-2xl ring-1 ring-line">
      <header className="flex items-center justify-between bg-[#25D366] px-4 py-3 text-[#06351b]">
        <div>
          <p className="text-sm font-semibold">Chat with me on WhatsApp</p>
          <p className="text-xs text-[#06351b]/80">Your message opens in WhatsApp</p>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-black/10">
          <X size={18} />
        </button>
      </header>
      <div className="space-y-3 p-4 text-sm">
        <p className="rounded-card bg-page p-3">Hi! What can I help you with?</p>
        <form onSubmit={send} className="space-y-3">
          <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} maxLength={500} placeholder="Type your message" aria-label="Your message" className="w-full rounded-lg border border-line p-3 text-sm" />
          <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full min-h-11 bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-[#06351b]">
            <Send size={16} aria-hidden="true" /> Send on WhatsApp
          </button>
        </form>
      </div>
    </section>
  );
}
