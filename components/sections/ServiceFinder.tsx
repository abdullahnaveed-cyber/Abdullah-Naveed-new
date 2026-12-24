"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, CheckCircle, Send, Undo } from "@/components/icons/FilledIcons";
import styles from "@/components/training/course-finder.module.css";
import own from "./service-finder.module.css";

export type ServiceFinderService = { title: string; text?: string; detailPath?: string };

type Stage = "new" | "growth" | "team";
type Challenge = "customers" | "brand" | "store" | "manual" | "ads";
type Need = "guidance" | "done" | "train";

const QUESTIONS = [
  {
    id: "stage",
    question: "What stage is your business at?",
    options: [
      { value: "new", label: "New business / just starting" },
      { value: "growth", label: "Running business, need growth" },
      { value: "team", label: "Have a team, need systems" },
    ],
  },
  {
    id: "challenge",
    question: "What is your biggest challenge?",
    options: [
      { value: "customers", label: "Not getting customers / leads" },
      { value: "brand", label: "Brand looks weak / unclear" },
      { value: "store", label: "Online store sales" },
      { value: "manual", label: "Too much manual work, need automation" },
      { value: "ads", label: "Ads running but no results" },
    ],
  },
  {
    id: "need",
    question: "What do you need?",
    options: [
      { value: "guidance", label: "Guidance only (consulting)" },
      { value: "done", label: "Done-for-you (agency)" },
      { value: "train", label: "Train my team" },
    ],
  },
] as const;

const LABELS: Record<string, string> = Object.fromEntries(
  QUESTIONS.flatMap((q) => q.options.map((o) => [o.value, o.label])),
);

/* Challenge -> real service keywords matched against live service titles.
   Fallback titles are Abdullah's actual service areas (homepage/consulting);
   they link to Work With Me when no detail page exists in the data. */
const CHALLENGE_SERVICE: Record<Challenge, { keywords: string[]; fallbackTitle: string; why: string }> = {
  customers: {
    keywords: ["digital marketing", "marketing strategy", "ai marketing", "seo"],
    fallbackTitle: "Digital Marketing & AI Marketing",
    why: "Your main problem is customer flow, so the fix starts with marketing that brings enquiries — strategy, search visibility and campaigns working together, not random posts.",
  },
  brand: {
    keywords: ["brand strategy", "brand identity", "graphic"],
    fallbackTitle: "Brand Strategy & Identity",
    why: "When the brand looks weak or unclear, customers hesitate before they even ask the price. Positioning and identity first makes every later marketing rupee work harder.",
  },
  store: {
    keywords: ["shopify", "e-commerce", "ecommerce"],
    fallbackTitle: "Shopify & E-Commerce",
    why: "Store sales are a full chain — product, store experience, ads and fulfilment. This service looks at the whole chain instead of fixing one link at a time.",
  },
  manual: {
    keywords: ["agentic", "automation", "ai automation"],
    fallbackTitle: "AI & Automation (Agentic AI)",
    why: "Manual, repetitive work is exactly what AI-assisted workflows remove — tasks connected with human approvals, so your team spends time on work that needs people.",
  },
  ads: {
    keywords: ["ad creative", "ai marketing", "digital marketing", "marketing"],
    fallbackTitle: "AI Marketing & Ad Creatives",
    why: "Ads without results usually means the creative, audience or offer is off — not just the budget. This starts by fixing what people actually see and click.",
  },
};

const STAGE_LINE: Record<Stage, string> = {
  new: "For a new business, the goal is a clear direction from day one, so you do not spend on the wrong things first.",
  growth: "For a running business, the focus is growth you can measure — more of what works, less of what does not.",
  team: "With a team in place, the work is set up as a system your people can run, not a one-time effort.",
};

const NEED_LINE: Record<Need, string> = {
  guidance: "You asked for guidance, so start with a free call — you will leave with clear next steps for your situation.",
  done: "You want it done for you, so the next step is a short call to scope the work, or message on WhatsApp with your answers already filled in.",
  train: "You want your team trained, so look at the training options and apply — or book a call to plan team training.",
};

export function ServiceFinder({
  services = [],
  whatsapp = "",
}: {
  services?: ServiceFinderService[];
  whatsapp?: string;
}) {
  const [step, setStep] = useState(0);
  const [stage, setStage] = useState<Stage | null>(null);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [need, setNeed] = useState<Need | null>(null);
  const [shareNote, setShareNote] = useState("");
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadHoneypot, setLeadHoneypot] = useState("");
  const [leadState, setLeadState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const result = useMemo(() => {
    if (!stage || !challenge || !need) return null;
    const map = CHALLENGE_SERVICE[challenge];
    const pool = services.filter((s) => s.title?.trim());
    let matched: ServiceFinderService | undefined;
    for (const key of map.keywords) {
      matched = pool.find((s) => s.title.toLowerCase().includes(key));
      if (matched) break;
    }
    const title = matched?.title ?? map.fallbackTitle;
    const href = matched?.detailPath || "/work-with-me";
    return {
      title,
      href,
      why: [map.why, STAGE_LINE[stage], NEED_LINE[need]].join(" "),
    };
  }, [stage, challenge, need, services]);

  const answersText = stage && challenge && need
    ? `Business stage: ${LABELS[stage]}. Biggest challenge: ${LABELS[challenge]}. I need: ${LABELS[need]}.`
    : "";

  function answer(value: string) {
    if (step === 0) setStage(value as Stage);
    if (step === 1) setChallenge(value as Challenge);
    if (step === 2) setNeed(value as Need);
    setShareNote("");
    setStep((s) => Math.min(s + 1, 3));
  }

  function restart() {
    setStage(null);
    setChallenge(null);
    setNeed(null);
    setShareNote("");
    setLeadState("idle");
    setStep(0);
  }

  const waBase = whatsapp?.startsWith("https://wa.me/") ? whatsapp.split("?")[0] : "https://wa.me/923455322869";
  const waHref = result
    ? `${waBase}?text=${encodeURIComponent(`Assalamualaikum Abdullah, I used the Service Finder on your website. ${answersText} Recommended: ${result.title}. Please guide me on the next step.`)}`
    : waBase;

  async function share() {
    if (!result) return;
    const url = "https://itsabdullahnaveed.vercel.app/consulting";
    const text = `Which service is right for your business? Take the 30-second service finder by Abdullah Naveed: ${url}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Service Finder", text, url });
        return;
      }
      throw new Error("no-share");
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setShareNote("Link copied — paste it anywhere to send it to a friend.");
      } catch {
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      }
    }
  }

  async function submitLead(e: React.FormEvent) {
    e.preventDefault();
    if (!result || leadState === "sending") return;
    setLeadState("sending");
    try {
      const res = await fetch("/api/service-finder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadName,
          phone: leadPhone,
          website: leadHoneypot,
          stage, challenge, need,
          recommendation: result.title,
          answers: answersText,
        }),
      });
      if (!res.ok) throw new Error("failed");
      setLeadState("sent");
    } catch {
      setLeadState("error");
    }
  }

  const progress = step >= 3 ? 100 : ((step + 1) / QUESTIONS.length) * 100;
  const current = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];

  const bookBtn = (
    <Link key="book" href="/contact?topic=consulting#book" className={need === "guidance" ? styles.primary : styles.secondary}>
      Book a free call <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  );
  const viewBtn = result ? (
    <Link key="view" href={result.href} className={need === "done" ? styles.primary : styles.secondary}>
      View service <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  ) : null;
  const trainBtn = (
    <Link key="train" href="/training" className={need === "train" ? styles.primary : styles.secondary}>
      See team training <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  );
  const waBtn = (
    <a key="wa" href={waHref} target="_blank" rel="noopener noreferrer" className={styles.secondary}>
      WhatsApp these answers <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
  const actions = need === "train"
    ? [trainBtn, bookBtn, waBtn]
    : need === "done"
      ? [viewBtn, waBtn, bookBtn]
      : [bookBtn, viewBtn, waBtn];

  return (
    <section className={`${styles.wrap} finder-animated`} aria-labelledby="service-finder-heading">
      <div className={styles.card}>
        <div className={styles.intro}>
          <p className={styles.badge}>30-second service finder</p>
          <h2 id="service-finder-heading" className={styles.heading}>
            Which service is right for your business?
          </h2>
          <p className={styles.sub}>
            Answer three quick questions and we will match you with the right service and next step.
          </p>
          <div
            className={styles.progress}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-label="Service finder progress"
          >
            <span style={{ width: `${progress}%` }} />
          </div>
          <p className={styles.stepLabel} aria-hidden="true">
            {step >= 3 ? "Your match" : `Question ${step + 1} of ${QUESTIONS.length}`}
          </p>
        </div>

        <div key={step} className={`${styles.panel} finder-panel`} aria-live="polite">
          {step < 3 ? (
            <>
              <h3 className={styles.question}>{current.question}</h3>
              <div className={styles.options}>
                {current.options.map((opt, i) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={styles.option}
                    onClick={() => answer(opt.value)}
                  >
                    <span className={styles.chip} aria-hidden="true">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
              {step > 0 && (
                <button type="button" className={styles.back} onClick={() => setStep((s) => s - 1)}>
                  <ArrowLeft size={16} aria-hidden="true" /> Back
                </button>
              )}
            </>
          ) : result ? (
            <div className={styles.result}>
              <p className={styles.resultEyebrow}>
                <CheckCircle size={16} aria-hidden="true" /> Your recommended service
              </p>
              <h3 className={styles.resultTitle}>{result.title}</h3>
              <p className={styles.why}>{result.why}</p>
              <div className={styles.actions}>{actions}</div>

              {leadState === "sent" ? (
                <p className={styles.shareNote}>Saved — Abdullah will contact you on WhatsApp with the next step.</p>
              ) : (
                <form className={own.leadForm} onSubmit={submitLead}>
                  <p className={own.leadLabel}>Want this recommendation followed up? Leave your WhatsApp (optional):</p>
                  <div className={own.leadRow}>
                    <input
                      className={own.input}
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="Your name"
                      autoComplete="name"
                      maxLength={80}
                      required
                      aria-label="Your name"
                    />
                    <input
                      className={own.input}
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      placeholder="WhatsApp number"
                      autoComplete="tel"
                      inputMode="tel"
                      maxLength={32}
                      required
                      aria-label="WhatsApp number"
                    />
                    <input
                      className={own.honeypot}
                      value={leadHoneypot}
                      onChange={(e) => setLeadHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                    />
                    <button type="submit" className={own.leadBtn} disabled={leadState === "sending"}>
                      {leadState === "sending" ? "Saving…" : "Save my answers"}
                    </button>
                  </div>
                  {leadState === "error" && (
                    <p className={own.leadError}>Could not save right now — use the WhatsApp button above instead.</p>
                  )}
                </form>
              )}

              <div className={styles.resultFoot}>
                <button type="button" className={styles.ghost} onClick={share}>
                  <Send size={16} aria-hidden="true" /> Send to a friend
                </button>
                <button type="button" className={styles.ghost} onClick={restart}>
                  <Undo size={16} aria-hidden="true" /> Start again
                </button>
              </div>
              {shareNote && <p className={styles.shareNote}>{shareNote}</p>}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
