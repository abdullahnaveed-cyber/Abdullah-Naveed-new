import type { SeoFields } from "@/lib/seo-fields";
// Blog posts are published from Firestore only.
import { readSeoFields } from "./seo-fields";
import { slugify } from "./slug";
import { safeCardImage } from "./home-content";
import { adminDb, firebaseConfigured } from "./firebase-admin";
import { decodeRich,plainBody } from './rich-content';
import { blockText } from './dynamic-page-policy';
export type PostMeta = SeoFields & { slug: string; title: string; description: string; date: string; category: string; readingMinutes: number; image?: string };
export type Heading = { id: string; text: string; level: 2 | 3 };
export type Post = PostMeta & { content: string; headings: Heading[]; format: "mdx" | "md"; richBody?:string };
export interface BlogSource {getPosts(): Promise<PostMeta[]>;getPost(slug: string): Promise<Post | null>;}
const firestoreSource: BlogSource = {
  async getPosts() {
    const snap = await adminDb().collection("posts").get();
    return snap.docs.filter((d) => d.data().published === true && /^[a-z0-9-]+$/.test(d.id) && typeof d.data().title === "string" && d.data().title.trim()).map((d) => toPost(d.id, d.data())).map(({ content, headings, richBody, ...meta }) => meta).sort((a, b) => b.date.localeCompare(a.date));
  },
  async getPost(slug) {
    if (!/^[a-z0-9-]+$/.test(slug)) return null;
    const doc = await adminDb().collection("posts").doc(slug).get();
    return doc.exists && doc.data()?.published === true && typeof doc.data()?.title === "string" && String(doc.data()?.title).trim() ? toPost(doc.id, doc.data()!) : null;
  },
};
function toPost(slug: string, d: Record<string, unknown>): Post {
  const content = String(d.content ?? ""),richBody=typeof d.richBody==='string'?d.richBody:undefined,rich=decodeRich(richBody);
  const headings: Heading[] = rich!==null?rich.filter(b=>b.kind==='h2'||b.kind==='h3').map(b=>({level:b.kind==='h2'?2:3,text:blockText(b),id:slugify(blockText(b))})):[...content.matchAll(/^(#{2,3})\s+(.+)$/gm)].map((m) => ({level: m[1].length as 2 | 3, text: m[2].trim(), id: slugify(m[2].trim()),}));
  return {...readSeoFields(d), slug, title: String(d.title ?? ""), description: String(d.description ?? ""), date: String(d.date ?? ""),category: String(d.category ?? "General"), readingMinutes: Math.max(1, Math.ceil((rich!==null?plainBody(rich):content).trim().split(/\s+/).length / 200)),image: safeCardImage(d.image),content, headings, format: "md",richBody};
}
const source: BlogSource = {
  async getPosts() {if (!firebaseConfigured) return [];try { return await firestoreSource.getPosts(); }catch (err) { console.error("posts read failed", err); return []; }},
  async getPost(slug) {if (!firebaseConfigured) return null;try { return await firestoreSource.getPost(slug); }catch (err) { console.error("post read failed", err); return null; }},
};
export const getPosts = () => source.getPosts();
export const getPost = (slug: string) => source.getPost(slug);
// Homepage never displays drafts or bundled sample articles as real recent work.
export type Insight = PostMeta;
export async function getLatestPublishedPosts(): Promise<Insight[]> {
  if (!firebaseConfigured) return [];
  try {
    const snap = await adminDb().collection("posts").where("published", "==", true).get();
    return snap.docs.filter(doc => /^[a-z0-9-]+$/.test(doc.id) && typeof doc.data().title === "string" && doc.data().title.trim())
      .sort((a, b) => String(b.data().date ?? "").localeCompare(String(a.data().date ?? "")) || a.id.localeCompare(b.id))
      .slice(0, 3).map(doc => {const d = doc.data();const { content, headings, format, richBody, ...meta } = toPost(doc.id, d);return { ...meta, image: safeCardImage(d.image) };});
  } catch (err) { console.error("Homepage articles read failed", err); return []; }
}
