// Shared, non-secret metadata and admin tag helpers. Never use these as page body copy.
import { slugify } from './slug';
import { servicePath } from './service-path';
export type SeoFields = { seoTitle?: string; seoDescription?: string; ogImage?: string };
export const SEO_TITLE_MAX = 300;
export const SEO_DESCRIPTION_MAX = 300;
export const TAG_MAX = 40;
export const TAG_COUNT = 30;
export const TAG_INPUT_MAX = 2000;
export const recordSeoCollections = ['courses', 'posts', 'activities', 'work', 'services', 'testimonials'] as const;
export function hasRecordSeo(key: string) { return (recordSeoCollections as readonly string[]).includes(key); }
export function readSeoFields(d: Record<string, unknown>): SeoFields {
  return { seoTitle: typeof d.seoTitle === 'string' ? d.seoTitle.trim() : '', seoDescription: typeof d.seoDescription === 'string' ? d.seoDescription.trim() : '', ogImage: typeof d.ogImage === 'string' && /^https?:\/\//.test(d.ogImage.trim()) ? d.ogImage.trim() : '' };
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
  if(allowSeo && fd.has('ogImage')) {
    const raw=fd.get('ogImage');
    if(typeof raw!=='string')return {data:{},error:'Invalid sharing image field.'};
    const v=raw.trim();
    if(v && (!/^https?:\/\/[^\s]+$/.test(v)||v.length>1000))return {data:{},error:'Sharing image must be a valid http(s) image URL.'};
    data.ogImage=v;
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
  {key:'home',label:'Homepage',path:'/',title:'',description:'Official website of Abdullah Naveed.'},
  {key:'about',label:'About Me',path:'/about',title:'About',description:'About Abdullah Naveed.'},
  {key:'consulting',label:'Consulting',path:'/consulting',title:'Consulting',description:'Explore consulting services and enquiries.'},
  {key:'training',label:'Training & Courses',path:'/training',title:'Training & Courses',description:'Explore available courses and training enquiries.'},
  {key:'activities',label:'Events & Activities',path:'/activities',title:'Events & Activities',description:'Explore workshops, guest sessions, alumni meetups, academic activities and professional engagements.'},
  {key:'work-with-me',label:'Work With Me',path:'/work-with-me',title:'Work With Me',description:'Explore services and project enquiries.'},
  {key:'blog',label:'Blog',path:'/blog',title:'Blog',description:'Explore published articles.'},
  {key:'contact',label:'Contact',path:'/contact',title:'Contact',description:'Send a message or book a free call about consulting, training, event invitations or project enquiries.'},
  {key:'faq',label:'FAQs',path:'/faq',title:'Frequently Asked Questions',description:'Browse frequently asked questions.'},
  {key:'privacy',label:'Privacy policy',path:'/privacy',title:'Privacy Policy',description:'How this site handles contact messages, email sign-ups, the chat assistant and analytics cookies.'},
  {key:'terms',label:'Terms of use',path:'/terms',title:'Terms of Use',description:'Terms for using the Abdullah Naveed website.'},
  {key:'cv',label:'CV',path:'/cv',title:'CV',description:'Professional curriculum vitae of Abdullah Naveed.'},
  {key:'books',label:'Books',path:'/books',title:'Books',description:'Books and prompt guides by Abdullah Naveed. Read a free preview, then get licensed access in your private reader library.'},
  {key:'resources',label:'Free Resources',path:'/resources',title:'Free Resources',description:'Free guides, templates and checklists on AI marketing, branding, e-commerce and design by Abdullah Naveed.'},
  {key:'apply',label:'Apply / Admission',path:'/apply',title:'Apply for a course — Admission form',description:'Apply for a practical digital skills course with Abdullah Naveed — graphic design, digital marketing, e-commerce, AI and video.'},
  {key:'testimonials',label:'Testimonials',path:'/testimonials',title:'Share your feedback',description:'Submit your experience and rating for review.'},
  {key:'newsletter',label:'Newsletter',path:'/newsletter',title:'Newsletter',description:'Subscribe to updates from Abdullah Naveed.'},
  {key:'profit-calculator',label:'Profit Calculator (tool)',path:'/profit-calculator',title:'Profit Calculator',description:'Estimate business profit, expenses, margins and model-specific financial metrics.'},
  {key:'student-portfolio',label:'Student Portfolio',path:'/student-portfolio',title:'Student Portfolio Showcase',description:'Explore practical projects created by students across digital skills and training programmes.'},
] as const;
export function recordSeoPath(key:string,id:string|undefined,slug:string,title:string):string {
  const clean=slug.trim() || (['courses','books','resources'].includes(key)?slugify(title):'');
  if(key==='courses')return clean&&/^[a-z0-9-]{1,120}$/.test(clean)?`/training/${clean}`:'';
  if(key==='posts'||key==='activities')return clean&&/^[a-z0-9-]{1,80}$/.test(clean)?`/${key==='posts'?'blog':'activities'}/${clean}`:'';
  if(key==='services')return servicePath(id,slug.trim());
  if(key==='work')return id&&/^[A-Za-z0-9_-]{1,80}$/.test(id)?`/work-with-me/${id}`:'';
  if(key==='books')return clean&&/^[a-z0-9-]{1,120}$/.test(clean)?`/books/${clean}`:(id?`/books/${id}`:'');
  if(key==='resources')return clean&&/^[a-z0-9-]{1,120}$/.test(clean)?`/resources/${clean}`:(id?`/resources/${id}`:'');
  return '';
}
