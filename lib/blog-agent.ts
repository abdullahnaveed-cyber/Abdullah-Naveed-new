// Server-only. Writes one draft blog post per run. Drafts stay unpublished until you publish them in admin.
import { FieldValue } from "firebase-admin/firestore";
import { adminDb, firebaseConfigured } from "./firebase-admin";
import { askClaude } from "./ai";
import { getIntegrationOptions } from "./integrations";
import { enabled, validModel } from "./integration-config";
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

export async function runBlogAgent(manual = false): Promise<{ status: "created" | "skipped"; slug?: string; reason?: string }> {
  if (!firebaseConfigured) return { status: "skipped", reason: "Firebase is not configured." };
  const options = await getIntegrationOptions();
  if (!enabled(options,"blog")) return {status:"skipped",reason:"Blog automation disabled."};
  const db = adminDb();
  const date = todayKarachi();
  const state = db.collection("settings").doc("blogAgentState");
  const lease = crypto.randomUUID();
  const claim = await db.runTransaction(async tx => {
    const prev=(await tx.get(state)).data() ?? {};
    if (Number(prev.leaseUntil)>Date.now()) return false;
    if (prev.lastDate===date) return false;
    if (!manual && Number(prev.lastSuccessAt)>Date.now()-(options.blogDays??1)*86_400_000+3_600_000) return false;
    tx.set(state,{lease,leaseUntil:Date.now()+6*60_000},{merge:true});return true;
  });
  if (!claim) return {status:"skipped",reason:"Already running, completed today, or not due yet."};
  let created=false;
  try {

  // One draft per day, even if the cron runs twice.
  const today = await db.collection("posts").where("date", "==", date).limit(1).get();
  if (!today.empty) return { status: "skipped", reason: "A post for today already exists." };

  const recent = await db.collection("posts").limit(40).get();
  const recentTitles = recent.docs.map((d) => String(d.data().title ?? "")).filter(Boolean);
  const customTopics = (options.blogTopics ?? "").split(/\r?\n/).map(t=>t.trim()).filter(Boolean);
  const topics = customTopics.length ? customTopics : TOPICS;
  const topic = topics[dayOfYear() % topics.length];
  const cfg = await getSettings();

  const system = [
    `You write blog posts for ${site.name}, ${site.positioning}, based in Karachi, Pakistan.`,
    "Voice: clear, practical, friendly. Short paragraphs. Plain English.",
    "Additional tone preference, if compatible with rules: " + (options.blogTone || ""),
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
    model: (options.blogModel && validModel(options.blogModel) ? options.blogModel : process.env.AI_BLOG_MODEL) || "claude-sonnet-5-5",
    system,
    messages: [{ role: "user", content: user }],
    maxTokens: 3000,
  });
  const draft = parseDraft(raw);

  // Unique slug: add -2, -3 and so on if the title already exists.
  const base = slugify(draft.title) || `post-${date}`;
  let slug = base;
  for (let n = 2; (await db.collection("posts").doc(slug).get()).exists; n++) slug = `${base}-${n}`;

  await db.collection("posts").doc(slug).create({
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
  created=true;
  return { status: "created", slug };
  } finally {
    await db.runTransaction(async tx => {const current=(await tx.get(state)).data();if(current?.lease===lease)tx.set(state,{leaseUntil:0,...(created?{lastDate:date,lastSuccessAt:Date.now()}: {})},{merge:true});}).catch(()=>console.error("Blog run state update failed"));
  }
}
