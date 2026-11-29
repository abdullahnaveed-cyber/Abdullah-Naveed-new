// Server-only. Writes one draft blog post per run. Drafts stay unpublished until you publish them in admin.
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, firebaseConfigured } from "./firebase-admin";
import { askClaude } from "./ai";
import { getSettings } from "./settings";
import { slugify } from "./slug";
import { site } from "@/data/site";

// Ideas the agent rotates through. Add or change these any time.
const TOPICS = [
  "How small businesses can use AI tools for content without losing their brand voice",
  "Brand positioning basics for a small online store",
  "A simple weekly marketing routine for a busy business owner",
  "How to tell whether your marketing is bringing in customers",
  "Choosing AI tools for marketing: a practical checklist",
  "Why consistent brand messaging builds trust",
  "What to fix before you run ads on your e-commerce store",
  "How students can build a portfolio with AI-assisted design",
  "Common social media ad mistakes and how to avoid them",
  "Writing product descriptions that sell, with AI help",
];

const todayKarachi = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
const dayOfYear = () => Math.floor((Date.now() - Date.UTC(new Date().getUTCFullYear(), 0, 0)) / 86_400_000);

type Draft = { title: string; description: string; category: string; content: string };

function parseDraft(raw: string): Draft {
  const cleaned = raw.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const d = JSON.parse(cleaned) as Partial<Draft>;
  if (!d.title || !d.description || !d.category || !d.content) throw new Error("Draft is missing fields.");
  if (d.content.length < 400) throw new Error("Draft is too short.");
  return {
    title: d.title.slice(0, 140),
    description: d.description.slice(0, 300),
    category: d.category.slice(0, 40),
    content: d.content.slice(0, 50000),
  };
}

export async function runBlogAgent(): Promise<{ status: "created" | "skipped"; slug?: string; reason?: string }> {
  if (!firebaseConfigured) return { status: "skipped", reason: "Firebase is not configured." };
  const db = adminDb();
  const date = todayKarachi();

  // One draft per day, even if the cron runs twice.
  const today = await db.collection("posts").where("date", "==", date).limit(1).get();
  if (!today.empty) return { status: "skipped", reason: "A post for today already exists." };

  const recent = await db.collection("posts").limit(40).get();
  const recentTitles = recent.docs.map((d) => String(d.data().title ?? "")).filter(Boolean);
  const topic = TOPICS[dayOfYear() % TOPICS.length];
  const cfg = await getSettings();

  const system = [
    `You write blog posts for ${site.name}, ${site.positioning}, based in Karachi, Pakistan.`,
    "Voice: clear, practical, friendly. Short paragraphs. Plain English.",
    "Rules:",
    "- Teach something useful. Do not invent case studies, client names, numbers, statistics, quotes or testimonials.",
    "- Do not claim results or make guarantees. Do not give legal, medical or financial advice.",
    "- Use Markdown. Use ## for section headings and - for bullet points. 700 to 900 words.",
    "- End with a short call to action that invites the reader to book a free call at /contact?topic=consulting.",
    "- Reply with JSON only, no text before or after it, in this exact shape:",
    '  {"title": "...", "description": "one sentence for search results, under 160 characters", "category": "one or two words", "content": "markdown body without the title"}',
  ].join("\n");

  const user = [
    `Topic idea: ${topic}.`,
    recentTitles.length ? `Do not repeat these existing titles or angles: ${recentTitles.slice(0, 40).join(" | ")}.` : "",
    cfg.consultingTitle ? `Services offered: consulting in brand strategy and AI marketing, and training in digital skills.` : "",
    "Write the post now.",
  ].filter(Boolean).join("\n");

  const raw = await askClaude({
    model: process.env.AI_BLOG_MODEL || "claude-sonnet-5-5",
    system,
    messages: [{ role: "user", content: user }],
    maxTokens: 3000,
  });
  const draft = parseDraft(raw);

  // Unique slug: add -2, -3 and so on if the title already exists.
  const base = slugify(draft.title) || `post-${date}`;
  let slug = base;
  for (let n = 2; (await db.collection("posts").doc(slug).get()).exists; n++) slug = `${base}-${n}`;

  await db.collection("posts").doc(slug).set({
    slug,
    title: draft.title,
    description: draft.description,
    category: draft.category,
    date,
    content: draft.content,
    published: false,
    source: "ai-agent",
    createdAt: FieldValue.serverTimestamp(),
  });
  return { status: "created", slug };
}
