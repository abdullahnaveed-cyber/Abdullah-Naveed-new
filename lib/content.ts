import { readSeoFields } from "./seo-fields";
import { readIconFields, type SmartIconFields } from "./smart-icons";
// Public content readers. Firestore wins when it has items; otherwise the files in /data are used.
import type { DocumentData } from "firebase-admin/firestore";
import { adminDb, firebaseConfigured } from "./firebase-admin";
import { slugify } from "./slug";
import { faqQuestionKey } from "./faq-import";
import { courses as staticCourses, type Course } from "@/data/courses";
import { testimonials as staticTestimonials, type Testimonial } from "@/data/testimonials";
import { batches as staticBatches, type Batch } from "@/data/batches";
import { work as staticWork, type WorkItem } from "@/data/work";
import { faqs as staticFaqs, type Faq } from "@/data/faqs";
import { services as staticServices, type Service } from "@/data/services";
import { problems as staticHomeProblems, currentOrgs, pastOrgs } from "@/data/home";
import { safeCardImage, safeLink, mergeAffiliations, type Affiliation } from "./home-content";
import type { ProblemItems } from "./problems";
import { testimonialVideo, videoLayout, videoShape } from "./testimonial-video";
import { testimonialStatus } from "./testimonial-visibility";

const str = (v: unknown) => (typeof v === "string" ? v : "");

async function read<T>(name: string, map: (d: DocumentData, id: string) => T): Promise<T[] | null> {
  if (!firebaseConfigured) return null;
  try {
    const snap = await adminDb().collection(name).get();
    if (snap.empty) return null;
    return snap.docs
      .map((doc) => ({ o: typeof doc.data().order === "number" ? doc.data().order : 0, v: map(doc.data(), doc.id) }))
      .sort((a, b) => a.o - b.o)
      .map((x) => x.v);
  } catch (err) {
    console.error(`read ${name} failed`, err);
    return null;
  }
}

export async function getCourses(): Promise<Course[]> {
  return (await read<Course>("courses", (d, id) => ({
    ...readIconFields(d),
    ...readSeoFields(d),
    slug: str(d.slug) || slugify(str(d.title)) || id,
    title: str(d.title),
    summary: str(d.summary),
    duration: str(d.duration),
    topics: str(d.topics).split("\n").map((t) => t.trim()).filter(Boolean),
    image: str(d.image) || undefined,
    overview: str(d.overview) || undefined,
    audience: str(d.audience) || undefined,
    outcomes: str(d.outcomes).split("\n").map((t) => t.trim()).filter(Boolean),
    delivery: str(d.delivery) || undefined,
    admissionOpen: d.admissionOpen === true,
  }))) ?? staticCourses;
}
export async function getCourse(slug: string): Promise<Course | undefined> {
  return (await getCourses()).find((course) => course.slug === slug);
}
export async function getTestimonials(): Promise<Testimonial[]> {
  return (await read<Testimonial>("testimonials", (d) => ({ quote: str(d.quote), name: str(d.name), role: str(d.role) }))) ?? staticTestimonials;
}
export async function getBatches(): Promise<Batch[]> {
  return (await read<Batch>("batches", (d) => ({ course: str(d.course), start: str(d.start), notes: str(d.notes) }))) ?? staticBatches;
}
function mapWork(d: DocumentData, id: string): WorkItem {
  return { ...readSeoFields(d), id, title: str(d.title), client: str(d.client), summary: str(d.summary), href: safeLink(d.href), image: safeCardImage(d.image),
    category: str(d.category), challenge: str(d.challenge), strategy: str(d.strategy), execution: str(d.execution), results: str(d.results), hideOnHome: d.hideOnHome === true };
}
export async function getWork(): Promise<WorkItem[]> {
  return ((await read<WorkItem>("work", mapWork)) ?? staticWork).filter(w => w.title.trim());
}
export async function getWorkItem(id: string): Promise<WorkItem | undefined> {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) return undefined;
  if (!firebaseConfigured) return staticWork.find(w => w.id === id);
  const doc = await adminDb().collection("work").doc(id).get();
  const data = doc.data();
  return data && str(data.title).trim() ? mapWork(data, id) : undefined;
}
export async function getAffiliations(): Promise<Affiliation[]> {
  const saved = await read<Affiliation>("affiliations", d => ({ name: str(d.name).trim(), status: d.status === "past" ? "past" : "current", logo: safeCardImage(d.logo), href: safeLink(d.href), hidden: d.hidden === true }));
  const defaults: Affiliation[] = [...currentOrgs.map(name => ({ name, status: "current" as const })), ...pastOrgs.map(name => ({ name, status: "past" as const }))];
  return mergeAffiliations(defaults, saved ?? []);
}

export async function getFaqs(page: "home" | "consulting" | "training"): Promise<Faq[]> {
  const all = (await read<Faq>("faqs", (d) => ({
    q: str(d.q), a: str(d.a), home: d.showHome === true, consulting: d.showConsulting === true, training: d.showTraining === true,
  }))) ?? staticFaqs;
  return all.filter((f) => f[page]);
}

export async function getServices(page: "consulting" | "workWithMe"): Promise<Service[]> {
  const all = (await read<Service>("services", (d) => ({
    title: str(d.title),
    text: str(d.description || d.text),
    ...readIconFields(d),
    icon: str(d.icon) || null,
    consulting: d.showConsulting === true,
    workWithMe: d.showWorkWithMe === true,
  }))) ?? staticServices;
  return all.filter((s) => s[page]);
}

export type ProblemCard = SmartIconFields & { title: string; text: string; icon: string; iconUrl?: string };
export async function getProblems(): Promise<ProblemItems> {
  const all = await read<ProblemCard & { business: boolean; students: boolean }>("problems", (d) => ({
    title: str(d.title),
    text: str(d.text),
    icon: str(d.icon) || "target",
    ...readIconFields(d),
    business: d.forBusiness === true,
    students: d.forStudents === true,
  }));
  if (!all) return { ...staticHomeProblems, source: "fallback" };
  return {
    business: all.filter((p) => p.business),
    students: all.filter((p) => p.students),
    source: "firestore",
  };
}

export async function getAllFaqs(): Promise<Faq[]> {
  const all = await read<Faq>("faqs", (d) => ({
    q: str(d.q), a: str(d.a), home: d.showHome === true, consulting: d.showConsulting === true, training: d.showTraining === true,
  }));
  return all ?? staticFaqs;
}
export async function getAudienceTestimonials(): Promise<{ client: Testimonial[]; student: Testimonial[] }> {
  const all = ((await read<Testimonial & { hidden?: boolean }>("testimonials", (d) => ({
    quote: str(d.quote), name: str(d.name), role: str(d.role), audience: d.audience === "student" ? "student" : "client",
    image: safeCardImage(d.image), videoUrl: testimonialVideo(d.videoUrl)?.href, videoLayout: videoLayout(d.videoLayout), videoShape: videoShape(d.videoShape), videoPoster: safeCardImage(d.videoPoster), order: typeof d.order === "number" ? d.order : 0, hidden: d.hidden === true,
    rating: (typeof d.rating === "number" || typeof d.rating === "string") && [1, 2, 3, 4, 5].includes(Number(d.rating)) ? Number(d.rating) : undefined,
  }))) ?? []).filter(t => testimonialStatus(t) === "visible");
  return { client: all.filter((x) => x.audience === "client"), student: all.filter((x) => x.audience === "student") };
}

// SEO-only FAQs never enter the homepage/training/consulting or chatbot readers.
export async function getSeoFaqs(): Promise<Faq[]> {
  const [regular, imported] = await Promise.all([getAllFaqs(), read<Faq>("seoFaqs", (d) => ({ q: str(d.q), a: str(d.a) }))]);
  const seen = new Set<string>();
  return [...regular, ...(imported ?? [])].filter((f) => {
    const key = faqQuestionKey(f.q);
    if (!key || !f.a.trim() || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
