// Legacy compatibility types; no bundled personal data.
export type CvRole = { org: string; role: string; start: string; end: string; note: string; details: string[] };
export type CvEducation = { institution: string; degree: string; years: string; note: string };
export type CvCertification = { title: string; issuer: string; year: string; details: string[] };
export type CvAchievement = { title: string; year: string; text: string };
export type CvSkillGroup = { title: string; items: string[] };

export const CV = { name: "", phone: "", email: "", linkedin: "", address: "", title: "", statement: "", current: [] as CvRole[], past: [] as CvRole[], education: [] as CvEducation[], certifications: [] as CvCertification[], achievements: [] as CvAchievement[], expertise: [] as string[], skills: [] as CvSkillGroup[] };
