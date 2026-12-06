import { slugify } from './slug';
export const MAX_COURSE_ROWS = 100;
export const MAX_COURSE_FILE = 1_000_000;
export { parseServiceCsv as parseCourseCsv } from './service-bulk-import';
export const courseTitleKey = (value:string) => value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
const limits = {title:100, summary:1000, slug:120, duration:40, overview:2500, audience:500, outcomes:2000, delivery:120, topics:2000, seoTitle:300, seoDescription:300, tags:2000} as const;
type TextField = keyof typeof limits;
export type CourseRow = Record<TextField,string> & {admissionOpen:boolean|null};
const aliases:Record<TextField|'admissionOpen',string[]> = {
 title:['course','course name','course title','title'], summary:['short description','description','summary'], slug:['url','slug','handle','course web address'], duration:['duration'], overview:['overview','course overview','full description'], audience:['audience','who this course is for','target audience'], outcomes:['outcomes','learning outcomes'], delivery:['delivery','class format','format','delivery mode'], topics:['topics','syllabus'], seoTitle:['meta title','seo title','seotitle'], seoDescription:['meta description','seo description','seodescription'], tags:['focus keyword','suggested focus keyword','suggested focus keyword (metrics: not verified)','tags'], admissionOpen:['admission open','admission status','admissionopen','admissions open']
};
export function courseSlug(value:string) {
 return slugify(value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9\s-]+/g,' ')).replace(/-+/g,'-').slice(0,120).replace(/^-+|-+$/g,'');
}
const fields = Object.keys(limits) as TextField[];
export function validateCourseRow(value:unknown):CourseRow|null {
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const raw=value as Record<string,unknown>, row={} as CourseRow;
 for(const field of fields){const v=raw[field];if(typeof v!=='string'||v.trim().length>limits[field])return null;row[field]=v.trim();}
 if(!row.title||!row.summary||!row.slug||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug))return null;
 if(raw.admissionOpen!==null&&typeof raw.admissionOpen!=='boolean')return null;
 row.admissionOpen=raw.admissionOpen;
 const tags=row.tags.split(/[,\n]/).map(t=>t.trim()).filter(Boolean);
 if(tags.length>30||tags.some(t=>t.length>40))return null;
 return row;
}
function parseAdmission(v:unknown):boolean|null|undefined {
 if(v==null||v==='')return null;
 if(typeof v==='boolean')return v;
 if(typeof v!=='string'&&typeof v!=='number')return undefined;
 const s=String(v).trim().toLowerCase();if(!s)return null;
 if(['yes','true','1','open','admission open','admissions open'].includes(s))return true;
 if(['no','false','0','closed','admission closed','admissions closed'].includes(s))return false;
 return undefined;
}
export function parseCourseSheet(matrix:unknown):{rows:CourseRow[];error?:string}{
 const bad=(error:string)=>({rows:[],error});
 if(!Array.isArray(matrix)||matrix.length<2||matrix.length>MAX_COURSE_ROWS+1)return bad('Use a header row and 1–100 course rows.');
 if(!matrix.every(r=>Array.isArray(r)&&r.length<=50))return bad('Use up to 50 columns.');
 if(!matrix[0].every((v:unknown)=>v==null||typeof v==='string'))return bad('Use text column headers.');
 const header=(matrix[0] as (string|null)[]).map(v=>courseTitleKey((v??'').replace(/^\uFEFF/,'')));
 const mapping=new Map<string,number>();
 for(const [field,names] of Object.entries(aliases)){const indexes=header.map((h,i)=>names.includes(h)?i:-1).filter(i=>i>=0);if(indexes.length>1)return bad(`Duplicate column for ${field}.`);mapping.set(field,indexes[0]??-1);}
 if((mapping.get('title')??-1)<0||(mapping.get('summary')??-1)<0)return bad('Missing Course name or Short description column.');
 const rows:CourseRow[]=[],titles=new Set<string>(),slugs=new Set<string>();
 for(let i=1;i<matrix.length;i++){
  const cells=matrix[i] as unknown[];if(cells.every(v=>v==null||(typeof v==='string'&&!v.trim())))continue;
  const raw:Record<string,unknown>={};
  for(const field of fields){const v=cells[mapping.get(field)??-1];if(v!=null&&typeof v!=='string'&&!(field==='duration'&&typeof v==='number'&&Number.isFinite(v)))return bad(`Row ${i+1}: ${field} must be text.`);raw[field]=String(v??'').trim();}
  raw.slug=String(raw.slug).replace(/^\/training\//,'').replace(/\/$/,'')||courseSlug(String(raw.title));
  raw.admissionOpen=parseAdmission(cells[mapping.get('admissionOpen')??-1]);
  const row=validateCourseRow(raw);if(!row)return bad(`Row ${i+1}: invalid or overlong field, URL, tags or admission status.`);
  const key=courseTitleKey(row.title);if(titles.has(key)||slugs.has(row.slug))return bad(`Row ${i+1}: duplicate course name or URL.`);
  titles.add(key);slugs.add(row.slug);rows.push(row);
 }
 return rows.length?{rows}:bad('No course records found.');
}
