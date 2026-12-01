export const cvSections = {
  statement: "Professional statement", experience: "Work experience", education: "Education",
  certifications: "Certifications", expertise: "Expertise", achievements: "Achievements",
  projects: "Projects", skills: "Technical skills", activities: "Selected activities",
} as const;
export type CvSection = keyof typeof cvSections;
export type CvConfig = { publicEnabled: boolean; showPhoto: boolean; showPhone: boolean; showEmail: boolean; showLinkedin: boolean; showAddress: boolean; photo: string; sections: Record<CvSection, boolean> };
export const cvKeys = Object.keys(cvSections) as CvSection[];
export const cvFlags = ["publicEnabled", "showPhoto", "showPhone", "showEmail", "showLinkedin", "showAddress"] as const;
export const cvFlagLabels = { publicEnabled: "Enable public CV download", showPhoto: "Profile photo", showPhone: "Phone", showEmail: "Email", showLinkedin: "LinkedIn", showAddress: "Full address (public if enabled)" };
export function parseCvConfig(d: Record<string, unknown> = {}): CvConfig {
  const sections = Object.fromEntries(cvKeys.map(k => [k, d[`section_${k}`] !== false])) as CvConfig["sections"];
  return { publicEnabled: d.publicEnabled !== false, showPhoto: d.showPhoto !== false, showPhone: d.showPhone !== false, showEmail: d.showEmail !== false, showLinkedin: d.showLinkedin !== false, showAddress: d.showAddress === true, photo: typeof d.photo === "string" ? d.photo : "", sections };
}
export type CvEntry = { title: string; meta?: string; date?: string; details?: string[] };
export type CvData = { name: string; title: string; statement: string; photo: string; contact: string[]; sections: Record<Exclude<CvSection, "statement">, CvEntry[]> };
