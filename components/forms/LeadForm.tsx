"use client";
import { useSiteCopy } from "@/components/edit/SiteText";
import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight } from "@/components/icons/FilledIcons";
import { send, type Status } from "./send";
import { Honeypot } from "./Honeypot";

type Props = { source: "guide" | "footer"; variant: "guide" | "footer"; label: string; cta: string; success: string };

export function LeadForm({ source, variant, label, cta, success }: Props) {
  const copy = useSiteCopy();
  const id = useId();
  const submitting = useRef(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    const f = new FormData(e.currentTarget);
    setStatus("sending"); setError("");
    try {
      await send({ source, email: String(f.get("email") ?? ""), website: String(f.get("website") ?? "") });
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong."); setStatus("error");
    } finally { submitting.current = false; }
  }

  if (status === "done") return <p role="status" className={`text-sm ${variant === "footer" ? "text-inherit" : "text-white"}`}>{success}</p>;
  return (
    <form onSubmit={onSubmit} className="relative" aria-busy={status === "sending"}>
      <label htmlFor={id} className={variant === "footer" ? "text-sm opacity-90" : "sr-only"}>{label}</label>
      <Honeypot />
      {variant === "guide" ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <input id={id} name="email" type="email" autoComplete="email" required placeholder={copy.copy_global_lead_placeholder_guide} className="min-w-0 flex-1 rounded-full bg-white/10 px-5 py-3 text-white placeholder:text-white/50" />
          <button type="submit" disabled={status === "sending"} data-cta="guide-download" className="rounded-full bg-brand px-6 py-3 text-sm font-medium text-ink hover:bg-brand-dark hover:text-white disabled:opacity-60">{status === "sending" ? "Sending…" : cta}</button>
        </div>
      ) : (
        <div className="footer-signup-field mt-3 flex min-w-0 items-center gap-2 rounded-full p-1.5 pl-5">
          <input id={id} name="email" type="email" autoComplete="email" required placeholder={copy.copy_global_lead_placeholder_footer} className="min-w-0 flex-1 bg-transparent text-inherit placeholder:opacity-70 focus:outline-none" />
          <button type="submit" aria-label={cta} disabled={status === "sending"} data-cta="footer-email" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--glow-orange)] text-ink disabled:opacity-60">{status === "sending" ? <span className="text-xs" aria-hidden="true">…</span> : <ArrowRight size={18} aria-hidden="true" />}</button>
        </div>
      )}
      <p aria-live="polite" className={`text-sm ${variant === "footer" ? (status === "idle" ? "sr-only" : "mt-2 text-inherit") : "mt-2 min-h-5 text-red-300"}`}>{status === "error" ? error : status === "sending" ? "Sending…" : ""}</p>
    </form>
  );
}
