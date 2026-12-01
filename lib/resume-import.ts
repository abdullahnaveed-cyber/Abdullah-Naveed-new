import { createHash } from "node:crypto";
import { resume } from "./resume-import-source";
import { aboutRoles } from "../data/about";
export const importCollections = ["roles", "education", "certifications", "expertise", "achievements", "work", "skills"] as const;
export type ImportCollection = typeof importCollections[number];
export type RecordData = Record<string, unknown>;
export type Snapshot = Record<ImportCollection, {id:string; data:RecordData}[]>;
type Candidate = { collection:ImportCollection; data:RecordData; label:string; source:string };
export type Planned = Candidate & { id:string; status:"add"|"skip"; reason:string };
export const norm = (v:unknown) => typeof v === "string" ? v.normalize("NFKC").toLowerCase().replace(/&/g," and ").replace(/[^\p{L}\p{N}]+/gu," ").trim().replace(/\s+/g," ") : "";
const orgKey = (v:unknown) => {
  const k=norm(v);
  if (/^(kips css tns|tns trainings|tns)( karachi)?$/.test(k)) return "tns";
  if (/^(saylani it|saylani mass it training|smit|smit saylani mass it training)( karachi)?$/.test(k)) return "saylani";
  return k;
};
const titleKey = (v:unknown) => norm(v).replace(/\bpart time\b/g,"").trim();
const key = (c:ImportCollection,d:RecordData) => c === "roles" ? `${orgKey(d.org)}|${titleKey(d.role)}` : c === "education" ? `${norm(d.institution)}|${norm(d.degree)}` : norm(d.title);
function candidates(): Candidate[] {
  const result:Candidate[]=[];
  const add=(collection:ImportCollection,data:RecordData,label:string,source="Resume")=>result.push({collection,data,label,source});
  const roles=[resume.current[0],resume.current[1],resume.current[2],resume.past[0],resume.past[1],resume.current[3],...resume.past.slice(2)];
  for(const r of roles) add("roles",{...r,group:r.end?"past":"current",details:r.details.join("\n")},`${r.role} — ${r.org}`);
  for(const r of resume.education) add("education",r,`${r.degree} — ${r.institution}`);
  for(const r of resume.certifications) for(const title of r.details) add("certifications",{title,issuer:r.title===r.issuer?r.issuer:`${r.title} (${r.issuer})`,year:r.year,details:"",hidden:false},`${title} — ${r.title}`);
  for(const title of resume.expertise) add("expertise",{title,text:""},title);
  for(const r of resume.achievements.slice(0,3)) add("achievements",r,r.title);
  const clients=["Darvesh","Event project","Arlumina"];
  for(const [i,r] of resume.achievements.slice(3).entries()) add("work",{title:r.title,client:clients[i],summary:r.text},r.title);
  for(const r of resume.skills) add("skills",{title:r.title,items:r.items.join("\n")},r.title);
  return result;
}
function match(c:Candidate, d:RecordData):boolean {
  if(c.collection === "roles") return orgKey(c.data.org)===orgKey(d.org) && (!norm(d.role) || !norm(c.data.role) || titleKey(c.data.role)===titleKey(d.role));
  if(c.collection === "education") return norm(c.data.institution)===norm(d.institution) && (!norm(d.degree)|| norm(c.data.degree)===norm(d.degree));
  if(c.collection === "certifications") return norm(c.data.title)===norm(d.title) || (Array.isArray(d.details)?d.details:typeof d.details==="string"?d.details.split(/\n+/):[]).some(t=>norm(t)===norm(c.data.title));
  if(c.collection === "achievements" && /students trained/.test(norm(c.data.title)) && /students trained/.test(norm(d.title))) return true;
  return key(c.collection,c.data)===key(c.collection,d);
}
export function planImport(snapshot:Snapshot):Planned[] {
  const all=candidates();
  // When Firestore has no roles, the About page uses static roles. Preserve unmatched
  // fallback roles so adding the first database record does not make them disappear.
  if(snapshot.roles.length===0) for(const [group,items] of [["current",aboutRoles.current],["past",aboutRoles.past]] as const) for(const r of items) {
    const candidate:Candidate={collection:"roles",data:{...r,group,start:"",end:"",details:""},label:`${r.role||r.org} — ${r.org}`,source:"Existing website fallback"};
    if(!all.some(x=>x.collection==="roles" && match(candidate,x.data))) all.push(candidate);
  }
  const seen=Object.fromEntries(importCollections.map(c=>[c,[...snapshot[c]]])) as Snapshot;
  const orders=Object.fromEntries(importCollections.map(c=>[c,Math.max(0,...snapshot[c].map(r=>typeof r.data.order==="number" && Number.isFinite(r.data.order)?r.data.order:0))])) as Record<ImportCollection,number>;
  return all.map(c=>{
    const id="resume-"+createHash("sha256").update(`${c.collection}:${key(c.collection,c.data)}`).digest("hex").slice(0,32);
    const duplicate=seen[c.collection].find(r=>r.id===id || match(c,r.data));
    const cross=c.collection==="work" && seen.achievements.some(r=>norm(r.data.title)===norm(c.data.title));
    const grouped=c.collection==="certifications" && seen.certifications.some(r=>resume.certifications.some(g=>g.details.some(t=>norm(t)===norm(c.data.title)) && norm(r.data.title)===norm(g.title) && !String(r.data.details??"").trim()));
    if(duplicate||cross||grouped) return {...c,id,status:"skip",reason:cross?"Already listed under achievements":grouped?"Existing provider-level record; review manually":"Existing matching record (unchanged)"};
    const data={...c.data,order:++orders[c.collection]};
    seen[c.collection].push({id,data});
    return {...c,data,id,status:"add",reason:"New record"};
  });
}
export const isOldMilestone=(r:Planned)=>r.collection==="achievements" && /students trained/.test(norm(r.data.title));
export const resumeProfile={title:resume.title,statement:resume.statement};
