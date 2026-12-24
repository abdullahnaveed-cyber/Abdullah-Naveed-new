"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, CheckCircle, Send, Undo } from "@/components/icons/FilledIcons";
import styles from "./course-finder.module.css";

export type CourseFinderCourse = {
  slug: string;
  title: string;
  summary?: string;
  duration?: string;
  feePkr?: number | null;
  discountedFeePkr?: number | null;
  nextBatch?: string;
  mode?: string;
  admissionOpen?: boolean;
};

/* Real courses verified on the live site (sitemap + training page, Dec 2026).
   Used only when Firestore returns no courses, so the finder never dead-ends. */
const FALLBACK_COURSES: CourseFinderCourse[] = [
  { slug: "shopify-ecommerce-ai", title: "Shopify & E-Commerce", duration: "2 months", summary: "Build and grow a Shopify store: product research, supplier sourcing, AI content, Meta ads and fulfilment." },
  { slug: "digital-marketing", title: "Digital Marketing", duration: "4 months", summary: "Digital marketing end to end: strategy, SEO, paid search, Meta ads and AI search optimisation." },
  { slug: "graphic-design", title: "Graphic Design", duration: "4 months", summary: "Design skills from typography and layout to brand identity and social media content." },
  { slug: "ai-content-creation", title: "AI Content Creation", duration: "2 months", summary: "Generative AI and prompt engineering for product images, ad videos and visual content." },
  { slug: "agentic-ai-automation", title: "Agentic AI & Automation", duration: "2 months", summary: "AI-assisted workflows that connect tasks, tools and human approvals." },
  { slug: "ui-ux-design-figma", title: "UI/UX Design with Figma", duration: "3 months", summary: "User-centred interface design, wireframes, prototypes and responsive design systems." },
  { slug: "video-editing-motion-graphics", title: "Video Editing & Motion Graphics", duration: "4 months", summary: "Visual storytelling, editing principles and motion design for digital content." },
  { slug: "ecommerce-costing-profitability", title: "E-Commerce Costing & Profitability", duration: "1 month", summary: "Product costs, margins, advertising expenses and break-even calculations." },
  { slug: "ai-tools-for-teachers", title: "AI Tools for Teachers", duration: "1 month", summary: "Responsible AI-assisted lesson planning, learning materials and classroom productivity." },
];

type Audience = "me" | "child" | "team";
type Interest = "design" | "marketing" | "ecommerce" | "ai" | "video" | "uiux" | "teaching";
type Level = "beginner" | "some" | "working";

const QUESTIONS = [
  {
    id: "audience",
    question: "Who is the course for?",
    options: [
      { value: "me", label: "For me" },
      { value: "child", label: "For my child, a school student" },
      { value: "team", label: "For my team / employees" },
    ],
  },
  {
    id: "interest",
    question: "What do you want to learn?",
    options: [
      { value: "design", label: "Design & branding" },
      { value: "marketing", label: "Marketing & ads" },
      { value: "ecommerce", label: "Selling online / e-commerce" },
      { value: "ai", label: "AI content & automation" },
      { value: "video", label: "Video editing & animation" },
      { value: "uiux", label: "Websites & apps (UI/UX)" },
      { value: "teaching", label: "Teaching with AI tools" },
    ],
  },
  {
    id: "level",
    question: "What is the experience level?",
    options: [
      { value: "beginner", label: "Complete beginner" },
      { value: "some", label: "Some experience" },
      { value: "working", label: "Already working in this field" },
    ],
  },
] as const;

/* Interest -> course slug keywords, matched against live course data first. */
const INTEREST_COURSE: Record<Interest, string[]> = {
  design: ["graphic-design", "graphic"],
  marketing: ["digital-marketing", "marketing"],
  ecommerce: ["shopify", "ecommerce-ai", "e-commerce"],
  ai: ["ai-content", "agentic", "ai-"],
  video: ["video-editing", "video"],
  uiux: ["ui-ux", "uiux", "figma"],
  teaching: ["ai-tools-for-teachers", "teachers"],
};

function pickCourse(courses: CourseFinderCourse[], slugs: string[]): CourseFinderCourse {
  for (const key of slugs) {
    const hit = courses.find((c) => c.slug.toLowerCase().includes(key));
    if (hit) return hit;
  }
  return courses[0];
}

export function CourseFinder({ courses = [] }: { courses?: CourseFinderCourse[] }) {
  const pool = useMemo(() => {
    const live = courses.filter((c) => c.slug?.trim() && c.title?.trim());
    return live.length > 0 ? live : FALLBACK_COURSES;
  }, [courses]);

  const [step, setStep] = useState(0); // 0..2 questions, 3 = result
  const [audience, setAudience] = useState<Audience | null>(null);
  const [interest, setInterest] = useState<Interest | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [shareNote, setShareNote] = useState("");

  const result = useMemo(() => {
    if (!audience || !interest || !level) return null;
    let slugs = INTEREST_COURSE[interest];
    let note = "";
    if (audience === "child" && ["marketing", "ecommerce", "uiux", "teaching"].includes(interest)) {
      // School students: steer to a creative, beginner-friendly starting point.
      slugs = interest === "teaching" ? ["ai-content", "graphic"] : ["graphic-design", "graphic"];
      note = "For a school student, a creative foundation course is the right place to start — the business-focused courses can come later.";
    }
    if (interest === "ai" && level === "working" && audience !== "child") {
      slugs = ["agentic", "ai-content"];
      note = "Since you already work in this field, the automation-focused course will stretch you further than content basics.";
    }
    if (interest === "ecommerce" && level === "working" && audience !== "child") {
      note = "You already sell online, so pair this with E-Commerce Costing & Profitability to tighten margins and ad spend.";
    }
    const course = pickCourse(pool, slugs);
    const levelLine =
      level === "beginner"
        ? "It starts from the basics, so no prior experience is needed."
        : level === "some"
          ? "It builds on what you already know and takes it to a practical, portfolio-ready level."
          : "It is taught around real business work, so it fits someone already in the field.";
    const audienceLine =
      audience === "child"
        ? "A practical, project-based course your child can build real skills with, step by step."
        : audience === "team"
          ? "A practical course your team can apply to real work from the first weeks."
          : "A practical, project-based course matched to the direction you picked.";
    return { course, why: [audienceLine, levelLine, note].filter(Boolean).join(" ") };
  }, [audience, interest, level, pool]);

  function answer(value: string) {
    if (step === 0) setAudience(value as Audience);
    if (step === 1) setInterest(value as Interest);
    if (step === 2) setLevel(value as Level);
    setShareNote("");
    setStep((s) => Math.min(s + 1, 3));
  }

  function restart() {
    setAudience(null);
    setInterest(null);
    setLevel(null);
    setShareNote("");
    setStep(0);
  }

  async function share() {
    if (!result) return;
    const url = `https://itsabdullahnaveed.vercel.app/training/${encodeURIComponent(result.course.slug)}`;
    const text = `I found a course that might suit you: ${result.course.title} with Abdullah Naveed. Take the 30-second course finder: https://itsabdullahnaveed.vercel.app/training`;
    try {
      if (navigator.share) {
        await navigator.share({ title: result.course.title, text, url });
        return;
      }
      throw new Error("no-share");
    } catch {
      try {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setShareNote("Link copied — paste it anywhere to send it to a friend.");
      } catch {
        window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, "_blank", "noopener");
      }
    }
  }

  const progress = step >= 3 ? 100 : ((step + 1) / QUESTIONS.length) * 100;
  const current = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];

  return (
    <section className={`${styles.wrap} finder-animated`} aria-labelledby="course-finder-heading">
      <div className={styles.card}>
        <div className={styles.intro}>
          <p className={styles.badge}>30-second course finder</p>
          <h2 id="course-finder-heading" className={styles.heading}>
            Which course is right for you?
          </h2>
          <p className={styles.sub}>
            Answer three quick questions and we will match you with a course and a way to learn.
            Then send it to a friend who needs it too.
          </p>
          <div
            className={styles.progress}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-label="Course finder progress"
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
                <CheckCircle size={16} aria-hidden="true" /> Your matched course
              </p>
              <h3 className={styles.resultTitle}>{result.course.title}</h3>
              {result.course.duration && <p className={styles.duration}>Duration: {result.course.duration}</p>}
              <p className={styles.duration}>{result.course.discountedFeePkr || result.course.feePkr ? `Fee: Rs ${(result.course.discountedFeePkr ?? result.course.feePkr)?.toLocaleString()}` : "Fee: ask on enquiry"}{result.course.nextBatch ? ` · Next batch: ${result.course.nextBatch}` : ""}{result.course.mode ? ` · ${result.course.mode}` : ""}</p>
              <p className={styles.why}>{result.why}</p>
              <div className={styles.actions}>
                <Link href={`/training/${encodeURIComponent(result.course.slug)}`} className={styles.primary}>
                  View course <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                <Link
                  href={`/apply?course=${encodeURIComponent(result.course.slug)}`}
                  className={styles.secondary}
                >
                  Enquire now <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
                {audience === "team" && (
                  <Link href="/contact#book" className={styles.secondary}>
                    Talk about team training <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </div>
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
