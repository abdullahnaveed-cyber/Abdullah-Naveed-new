import { readIconFields, type SmartIconFields } from "./smart-icons";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";
export type Activity = SmartIconFields & {
  slug: string; title: string; category: string; organization: string; role: string;
  date: string; location: string; summary: string; description: string; image: string;
  videoUrl: string; seoTitle: string; seoDescription: string; featured: boolean; richBody?:string;
};
export type ActivityPhoto = { id: string; image: string; caption: string; order: number };
const str = (v: unknown) => typeof v === "string" ? v.trim() : "";
export function publicHttps(v: string): string | undefined {
  try { const url = new URL(v); return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined; } catch { return undefined; }
}
export function publicImage(v: string): string | undefined {
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v) ? v : publicHttps(v);
}
export function activityDate(v: string): string {
  const d = new Date(`${v}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
function fromDoc(id: string, d: Record<string, unknown>,includeBody=false): Activity | undefined {
  if (d.published !== true || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !str(d.title)) return undefined;
  return { ...readIconFields(d), slug: id, title: str(d.title), category: str(d.category), organization: str(d.organization), role: str(d.role), date: str(d.date), location: str(d.location), summary: str(d.summary), description: str(d.description), image: str(d.image), videoUrl: str(d.videoUrl), seoTitle: str(d.seoTitle), seoDescription: str(d.seoDescription), featured: d.featured === true,...(includeBody?{richBody:str(d.richBody)||undefined}:{}) };
}
export async function getActivities(): Promise<Activity[]> {
  if (!firebaseConfigured) return [];
  try {
    const snap = await adminDb().collection("activities").where("published", "==", true).get();
    return snap.docs.flatMap(doc => { const a = fromDoc(doc.id, doc.data()); return a ? [a] : []; }).sort((a,b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  } catch (err) { console.error("Activities read failed", err); return []; }
}
export async function getActivity(slug: string): Promise<Activity | undefined> {
  if (!firebaseConfigured || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) return undefined;
  const doc = await adminDb().collection("activities").doc(slug).get();
  const data = doc.data();return data ? fromDoc(doc.id, data,true) : undefined;
}
export async function getActivityPhotos(slug: string): Promise<ActivityPhoto[]> {
  if (!(await getActivity(slug))) return [];
  const snap = await adminDb().collection("activityPhotos").where("activitySlug", "==", slug).get();
  return snap.docs.map(doc => { const d = doc.data(); return { id: doc.id, image: str(d.image), caption: str(d.caption), order: typeof d.order === "number" ? d.order : 0 }; }).filter(p => publicImage(p.image)).sort((a,b) => a.order - b.order || a.id.localeCompare(b.id));
}
