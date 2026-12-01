import { adminDb } from "@/lib/firebase-admin";
import { getSettings } from "@/lib/settings";
import { parseCvConfig, type CvData, type CvConfig, type CvEntry } from "@/lib/cv-config";
const str = (v: unknown) => typeof v === "string" ? v.trim() : "";
const lines = (v: unknown) => str(v).split(/\n+/).map(x => x.trim()).filter(Boolean);
const order = (v: unknown) => typeof v === "number" && Number.isFinite(v) ? v : 0;
const join = (...v: unknown[]) => v.map(str).filter(Boolean).join(" · ");
export async function getCvConfig(): Promise<CvConfig> {
  return parseCvConfig((await adminDb().collection("cvSettings").doc("main").get()).data());
}
export async function getCvData(config: CvConfig): Promise<CvData> {
  const db = adminDb();
  // Do not silently generate an empty or outdated CV on a database failure.
  const names = ["roles", "education", "certifications", "expertise", "achievements", "work", "skills", "activities"] as const;
  const [profile, siteDoc, site, ...lists] = await Promise.all([
    db.collection("profile").doc("main").get(), db.collection("settings").doc("site").get(), getSettings(),
    ...names.map(n => db.collection(n).get()),
  ]);
  const m = profile.data() ?? {}, live = siteDoc.data() ?? {};
  const rows = Object.fromEntries(names.map((n,i) => [n, lists[i].docs.map(doc => doc.data()).filter(d => d.excludeFromCv !== true && d.hidden !== true).sort((a,b) => order(a.order)-order(b.order))])) as Record<typeof names[number], Record<string, unknown>[]>;
  const entry = (title: unknown, meta?: string, date?: string, details?: string[]): CvEntry => ({ title: str(title), meta, date, details });
  const photo = [config.photo, live.storyImage, live.heroImage].map(str).find(v => /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(v) && v.length <= 900000) ?? "";
  return {
    name: str(site.heroName) || "Abdullah Naveed", title: str(m.title) || site.heroRoles.split("\n").filter(Boolean).join(" · "),
    statement: config.sections.statement ? str(m.statement) || [str(live.aboutLead), str(live.aboutRest)].filter(Boolean).join(" ") : "", photo: config.showPhoto ? photo : "",
    contact: [config.showPhone ? site.phone : "", config.showEmail ? site.email : "", config.showLinkedin ? site.linkedin.replace(/^https?:\/\/(www\.)?/i, "") : "", config.showAddress ? str(m.address) : ""].filter(Boolean),
    sections: {
      experience: config.sections.experience ? rows.roles.map(d => entry(str(d.role) || d.org, str(d.org), str(d.start) ? `${str(d.start)}${str(d.end) === str(d.start) ? "" : ` – ${str(d.end) || (d.group === "past" ? "" : "Present")}`}`.replace(/ – $/, "") : str(d.end), [str(d.note), ...lines(d.details)].filter(Boolean))) : [],
      education: config.sections.education ? rows.education.map(d => entry(str(d.degree) || d.institution, str(d.institution), str(d.years), lines(d.note))) : [],
      certifications: config.sections.certifications ? rows.certifications.map(d => entry(d.title, str(d.issuer), str(d.issueDate) || str(d.year), lines(d.details))) : [],
      expertise: config.sections.expertise ? rows.expertise.map(d => entry(d.title)) : [],
      achievements: config.sections.achievements ? rows.achievements.map(d => entry(d.title, "", str(d.year), lines(d.text))) : [],
      projects: config.sections.projects ? rows.work.map(d => entry(d.title, str(d.client), "", lines(d.summary))) : [],
      skills: config.sections.skills ? rows.skills.map(d => entry(d.title, "", "", [lines(d.items).join(" | ")])) : [],
      activities: config.sections.activities ? rows.activities.filter(d => d.published === true && d.includeInCv === true).sort((a,b) => str(b.date).localeCompare(str(a.date))).map(d => entry(d.title, join(d.organization, d.role, d.location), str(d.date), lines(d.summary))) : [],
    },
  };
}
