import { readIconFields, type SmartIconFields } from "./smart-icons";
import { adminDb } from "@/lib/firebase-admin";

type Row = Record<string, unknown> & { id: string };
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : 0);
const lines = (v: unknown) => str(v).split(/\n+/).map((x) => x.trim()).filter(Boolean);

async function list(name: string): Promise<Row[]> {
  try {
    const snap = await adminDb().collection(name).get();
    const rows: Row[] = snap.docs.map((d) => ({ ...(d.data() as Record<string, unknown>), id: d.id }));
    return rows.filter(d => d.hidden !== true).sort((a, b) => num(a.order) - num(b.order));
  } catch (err) {
    console.error(`${name} failed to load:`, err);
    return [];
  }
}

async function main(): Promise<Record<string, unknown>> {
  try {
    const d = await adminDb().collection("profile").doc("main").get();
    return (d.data() as Record<string, unknown>) ?? {};
  } catch (err) {
    console.error("profile failed to load:", err);
    return {};
  }
}

export type Education = SmartIconFields & { institution: string; degree: string; years: string; note: string };
export type Certification = SmartIconFields & { title: string; issuer: string; year: string; details: string[]; link: string; image: string; issuerLogo: string; issueDate: string; credentialId: string };
export type Achievement = SmartIconFields & { title: string; year: string; text: string };
export type Expertise = SmartIconFields & { title: string; text: string };
export type SkillGroup = SmartIconFields & { title: string; items: string[] };

export type Profile = {
  title: string;
  statement: string;
  address: string;
  education: Education[];
  certifications: Certification[];
  achievements: Achievement[];
  expertise: Expertise[];
  skills: SkillGroup[];
};

export async function getProfile(): Promise<Profile> {
  const [m, edu, certs, ach, exp, skills] = await Promise.all([
    main(),
    list("education"),
    list("certifications"),
    list("achievements"),
    list("expertise"),
    list("skills"),
  ]);

  return {
    title: str(m.title),
    statement: str(m.statement),
    address: str(m.address),
    education: edu
      .filter((d) => str(d.institution))
      .map((d) => ({ ...readIconFields(d), institution: str(d.institution), degree: str(d.degree), years: str(d.years), note: str(d.note) })),
    certifications: certs
      .filter((d) => str(d.title) && d.hidden !== true)
      .map((d) => ({ ...readIconFields(d), title: str(d.title), issuer: str(d.issuer), year: str(d.year), details: lines(d.details), link: str(d.link), image: str(d.image), issuerLogo: str(d.issuerLogo), issueDate: str(d.issueDate), credentialId: str(d.credentialId) })),
    achievements: ach
      .filter((d) => str(d.title))
      .map((d) => ({ ...readIconFields(d), title: str(d.title), year: str(d.year), text: str(d.text) })),
    expertise: exp
      .filter((d) => str(d.title))
      .map((d) => ({ ...readIconFields(d), title: str(d.title), text: str(d.text) })),
    skills: skills
      .filter((d) => str(d.title))
      .map((d) => ({ ...readIconFields(d), title: str(d.title), items: lines(d.items) })),
  };
}
