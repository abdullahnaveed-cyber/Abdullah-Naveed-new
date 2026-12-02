// Shared, non-secret metadata and admin tag helpers. Never use these as page body copy.
import { slugify } from './slug';
export type SeoFields = { seoTitle?: string; seoDescription?: string };
export const SEO_TITLE_MAX = 300;
export const SEO_DESCRIPTION_MAX = 300;
export const TAG_MAX = 40;
export const TAG_COUNT = 30;
export const TAG_INPUT_MAX = 2000;
export const recordSeoCollections = ['courses', 'posts', 'activities', 'work', 'services'] as const;
export function hasRecordSeo(key: string) { return (recordSeoCollections as readonly string[]).includes(key); }
export function readSeoFields(d: Record<string, unknown>): SeoFields {
  return { seoTitle: typeof d.seoTitle === 'string' ? d.seoTitle.trim() : '', seoDescription: typeof d.seoDescription === 'string' ? d.seoDescription.trim() : '' };
}
export function parseTags(value: string): string[] {
  const seen = new Set<string>();
  return value.split(/[,\n]/).map(t=>t.trim().replace(/\s+/g,' ')).filter(t=>{const k=t.toLowerCase();if(!t||seen.has(k))return false;seen.add(k);return true;});
}
export function tagText(value: unknown): string {
  return typeof value === 'string' ? value : Array.isArray(value) ? value.filter(v=>typeof v==='string').join(', ') : '';
}
export function validateSeoInput(fd: FormData, allowSeo: boolean): {data: Record<string,string>; error?: string} {
  const data: Record<string,string> = {};
  if(allowSeo) for(const [name,max] of [['seoTitle',SEO_TITLE_MAX],['seoDescription',SEO_DESCRIPTION_MAX]] as const) {
    if(!fd.has(name))continue;
    const raw=fd.get(name);
    if(typeof raw!=='string')return {data:{},error:'Invalid SEO field.'};
    const v=raw.trim().replace(/\s+/g,' ');
    if(v.length>max)return {data:{},error:`${name==='seoTitle'?'SEO title':'Meta description'} must be at most ${max} characters.`};
    data[name]=v;
  }
  if(fd.has('tags')) {
    const raw=fd.get('tags');
    if(typeof raw!=='string'||raw.length>TAG_INPUT_MAX)return {data:{},error:'Tags input is too long or invalid.'};
    const tags=parseTags(raw);
    if(tags.length>TAG_COUNT||tags.some(t=>t.length>TAG_MAX))return {data:{},error:`Use up to ${TAG_COUNT} tags, each at most ${TAG_MAX} characters.`};
    data.tags=tags.join(', ');
  }
  return {data};
}
export const seoPages = [
  {key:'home',label:'Homepage',path:'/',title:'',description:'Abdullah Naveed is a brand strategy and AI marketing consultant and e-commerce trainer based in Karachi, Pakistan.'},
  {key:'about',label:'About Me',path:'/about',title:'About',description:'Abdullah Naveed is a brand strategy and AI marketing consultant, e-commerce specialist and trainer in Karachi, Pakistan.'},
  {key:'consulting',label:'Consulting',path:'/consulting',title:'Brand Strategy & AI Marketing Consulting',description:'Brand strategy and AI marketing consulting for business owners: clear positioning, AI-assisted workflows and measurable growth.'},
  {key:'training',label:'Training & Courses',path:'/training',title:'Training & Courses',description:'Explore practical digital skills courses, course outlines and training enquiries with Abdullah Naveed in Karachi.'},
  {key:'activities',label:'Events & Activities',path:'/activities',title:'Events & Activities',description:'Explore workshops, guest sessions, alumni meetups, academic activities and professional engagements.'},
  {key:'work-with-me',label:'Work With Me',path:'/work-with-me',title:'Work With Me',description:'Hire Abdullah Naveed for brand, marketing and e-commerce projects, with the team at ASWA Digital.'},
  {key:'blog',label:'Blog',path:'/blog',title:'Blog',description:'Practical articles on brand strategy, AI marketing and e-commerce by Abdullah Naveed.'},
  {key:'contact',label:'Contact',path:'/contact',title:'Contact',description:'Send a message or book a free call about consulting, training, event invitations or project enquiries.'},
  {key:'faq',label:'FAQs',path:'/faq',title:'Frequently Asked Questions',description:'Answers about brand strategy, AI marketing, e-commerce, consulting and training.'},
  {key:'privacy',label:'Privacy policy',path:'/privacy',title:'Privacy Policy',description:'How this site handles contact messages, email sign-ups, the chat assistant and analytics cookies.'},
  {key:'terms',label:'Terms of use',path:'/terms',title:'Terms of Use',description:'Terms for using the Abdullah Naveed website.'},
  {key:'cv',label:'CV',path:'/cv',title:'CV',description:'Professional curriculum vitae of Abdullah Naveed.'},
] as const;
export function recordSeoPath(key:string,id:string|undefined,slug:string,title:string):string {
  const clean=slug.trim() || (key==='courses'?slugify(title):'');
  if(key==='courses')return clean&&/^[a-z0-9-]{1,120}$/.test(clean)?`/training/${clean}`:'';
  if(key==='posts'||key==='activities')return clean&&/^[a-z0-9-]{1,80}$/.test(clean)?`/${key==='posts'?'blog':'activities'}/${clean}`:'';
  if(key==='work')return id&&/^[A-Za-z0-9_-]{1,80}$/.test(id)?`/work-with-me/${id}`:'';
  return '';
}
