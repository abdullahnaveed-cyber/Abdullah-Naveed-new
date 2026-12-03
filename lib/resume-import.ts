// Legacy interface retained so old callers cannot reintroduce bundled resume records.
export const importCollections = ["roles", "education", "certifications", "expertise", "achievements", "work", "skills"] as const;
export type ImportCollection = typeof importCollections[number];
export type RecordData = Record<string, unknown>;
export type Snapshot = Record<ImportCollection, {id:string; data:RecordData}[]>;
export type Planned = { collection:ImportCollection; data:RecordData; label:string; source:string; id:string; status:"add"|"skip"; reason:string };
export const norm = (v:unknown) => typeof v === "string" ? v.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim().replace(/\s+/g," ") : "";
export function planImport(_snapshot: Snapshot): Planned[] { return []; }
export const isOldMilestone = (_r: Planned) => false;
export const resumeProfile = { title: "", statement: "" };
