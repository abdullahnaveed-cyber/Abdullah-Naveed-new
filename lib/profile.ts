import { adminDb } from "@/lib/firebase-admin";

type Row = Record<string, unknown> & { id: string };

const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" ? v : 0);

async function listCollection(name: string): Promise<Row[]> {
  try {
    const snap = await adminDb().collection(name).get();
    const rows: Row[] = snap.docs.map((d) => ({
      ...(d.data() as Record<string, unknown>),
      id: d.id,
    }));
    return rows.sort((a, b) => num(a.order) - num(b.order));
  } catch (err) {
    console.error(`${name} failed to load:`, err);
    return [];
  }
}

export type Education = { institution: string; degree: string; years: string; note: string };
export type Certification = { title: string; issuer: string; year: string; link: string };
export type Achievement = { title: string; year: string; text: string };
export type Expertise = { title: string; text: string };
export type Skill = { name: string; level: string };

export type Profile = {
  education: Education[];
  certifications: Certification[];
  achievements: Achievement[];
  expertise: Expertise[];
  skills: Skill[];
  cvUrl: string;
};

export async function getProfile(): Promise<Profile> {
  const [edu, certs, ach, exp, skills, cv] = await Promise.all([
    listCollection("education"),
    listCollection("certifications"),
    listCollection("achievements"),
    listCollection("expertise"),
    listCollection("skills"),
    listCollection("cv"),
  ]);

  return {
    education: edu
      .filter((d) => str(d.institution))
      .map((d) => ({
        institution: str(d.institution),
        degree: str(d.degree),
        years: str(d.years),
        note: str(d.note),
      })),
    certifications: certs
      .filter((d) => str(d.title))
      .map((d) => ({
        title: str(d.title),
        issuer: str(d.issuer),
        year: str(d.year),
        link: str(d.link),
      })),
    achievements: ach
      .filter((d) => str(d.title))
      .map((d) => ({ title: str(d.title), year: str(d.year), text: str(d.text) })),
    expertise: exp
      .filter((d) => str(d.title))
      .map((d) => ({ title: str(d.title), text: str(d.text) })),
    skills: skills
      .filter((d) => str(d.name))
      .map((d) => ({ name: str(d.name), level: str(d.level) })),
    cvUrl: str(cv[0]?.url),
  };
}
