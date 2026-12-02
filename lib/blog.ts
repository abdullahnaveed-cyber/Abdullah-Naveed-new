import type { SeoFields } from "@/lib/seo-fields";
// Blog data layer. Pages only call getPosts/getPost, so the MDX source below
// can later be swapped for a database by changing `source`.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import matter from "gray-matter";
import { readSeoFields } from "./seo-fields";
import { slugify } from "./slug";
import { safeCardImage } from "./home-content";
import { adminDb, firebaseConfigured } from "./firebase-admin";

export type PostMeta = SeoFields & { slug: string; title: string; description: string; date: string; category: string; readingMinutes: number; image?: string };
export type Heading = { id: string; text: string; level: 2 | 3 };
// "mdx" = the sample files in /content/blog. "md" = posts typed in admin or written by the blog agent.
export type Post = PostMeta & { content: string; headings: Heading[]; format: "mdx" | "md" };
export interface BlogSource {
  getPosts(): Promise<PostMeta[]>;
  getPost(slug: string): Promise<Post | null>;
}

const DIR = join(process.cwd(), "content", "blog");

async function readPost(file: string): Promise<Post> {
  const raw = await readFile(join(DIR, file), "utf8");
  const { data, content } = matter(raw);
  const words = content.trim().split(/\s+/).length;
  const headings: Heading[] = [...content.matchAll(/^(#{2,3})\s+(.+)$/gm)].map((m) => ({
    level: m[1].length as 2 | 3,
    text: m[2].trim(),
    id: slugify(m[2].trim()),
  }));
  return {
    slug: file.replace(/\.mdx$/, ""),
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    date: String(data.date ?? ""),
    category: String(data.category ?? "General"),
    readingMinutes: Math.max(1, Math.ceil(words / 200)),
    image: safeCardImage(data.image),
    content,
    headings,
    format: "mdx",
  };
}

const mdxSource: BlogSource = {
  async getPosts() {
    const files = (await readdir(DIR)).filter((f) => f.endsWith(".mdx"));
    const posts = await Promise.all(files.map(readPost));
    return posts
      .map(({ content, headings, ...meta }) => meta)
      .sort((a, b) => b.date.localeCompare(a.date));
  },
  async getPost(slug) {
    if (!/^[a-z0-9-]+$/.test(slug)) return null;
    try { return await readPost(`${slug}.mdx`); } catch { return null; }
  },
};

// Posts written in the admin (Firestore). Only published posts are public.
const firestoreSource: BlogSource = {
  async getPosts() {
    const snap = await adminDb().collection("posts").get();
    return snap.docs
      .filter((d) => d.data().published === true && /^[a-z0-9-]+$/.test(d.id) && typeof d.data().title === "string" && d.data().title.trim())
      .map((d) => toPost(d.id, d.data()))
      .map(({ content, headings, ...meta }) => meta)
      .sort((a, b) => b.date.localeCompare(a.date));
  },
  async getPost(slug) {
    if (!/^[a-z0-9-]+$/.test(slug)) return null;
    const doc = await adminDb().collection("posts").doc(slug).get();
    return doc.exists && doc.data()?.published === true && typeof doc.data()?.title === "string" && String(doc.data()?.title).trim() ? toPost(doc.id, doc.data()!) : null;
  },
};

function toPost(slug: string, d: Record<string, unknown>): Post {
  const content = String(d.content ?? "");
  const headings: Heading[] = [...content.matchAll(/^(#{2,3})\s+(.+)$/gm)].map((m) => ({
    level: m[1].length as 2 | 3, text: m[2].trim(), id: slugify(m[2].trim()),
  }));
  return {
    ...readSeoFields(d), slug, title: String(d.title ?? ""), description: String(d.description ?? ""), date: String(d.date ?? ""),
    category: String(d.category ?? "General"), readingMinutes: Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200)),
    image: safeCardImage(d.image),
    content, headings, format: "md",
  };
}

// Once the admin has any records (including drafts), the database is authoritative.
// Bundled sample articles remain available only in an empty or unconfigured database.
const source: BlogSource = {
  async getPosts() {
    if (firebaseConfigured) {
      try {
        const p = await firestoreSource.getPosts();
        if (p.length || !(await adminDb().collection("posts").limit(1).get()).empty) return p;
      } catch (err) { console.error("posts read failed", err); return []; }
    }
    return mdxSource.getPosts();
  },
  async getPost(slug) {
    if (firebaseConfigured) {
      try {
        const p = await firestoreSource.getPost(slug);
        if (p) return p;
        if (!(await adminDb().collection("posts").limit(1).get()).empty) return null;
      } catch (err) { console.error("post read failed", err); return null; }
    }
    return mdxSource.getPost(slug);
  },
};
export const getPosts = () => source.getPosts();
export const getPost = (slug: string) => source.getPost(slug);

// Homepage never displays drafts or the bundled sample articles as real recent work.
export type Insight = PostMeta;
export async function getLatestPublishedPosts(): Promise<Insight[]> {
  if (!firebaseConfigured) return [];
  try {
    const snap = await adminDb().collection("posts").where("published", "==", true).get();
    return snap.docs.filter(doc => /^[a-z0-9-]+$/.test(doc.id) && typeof doc.data().title === "string" && doc.data().title.trim())
      .sort((a, b) => String(b.data().date ?? "").localeCompare(String(a.data().date ?? "")) || a.id.localeCompare(b.id))
      .slice(0, 3).map(doc => {
        const d = doc.data();
        const { content, headings, format, ...meta } = toPost(doc.id, d);
        return { ...meta, image: safeCardImage(d.image) };
      });
  } catch (err) { console.error("Homepage articles read failed", err); return []; }
}
