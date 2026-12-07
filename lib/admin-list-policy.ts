// Explicit list fields. Full edit forms continue loading their original complete documents.
export const ADMIN_LIST_PAGE_SIZE=40;
export const listCursor=(v:unknown):v is string=>typeof v==='string'&&v.length>0&&v.length<=150&& !/[\/\u0000-\u001f\u007f]/.test(v);
const common=['title','order','tags','source','hidden','visible','published'];
const fields:Record<string,string[]>={
 posts:['date','slug'],courses:['duration','summary','slug','admissionOpen'],affiliations:['name','status'],testimonials:['name','quote','videoUrl','rating'],
 work:['client'],faqs:['q','showHome','showConsulting','showTraining'],seoFaqs:['q'],services:['text','slug','publishDetail','showConsulting','showWorkWithMe'],
 batches:['course','start','notes'],problems:['forBusiness','forStudents','iconUrl'],roles:['org','group','start','end'],education:['institution','degree','years'],
 certifications:['issuer','year'],activities:['category','date','organization','featured'],activityPhotos:['caption','activitySlug','image'],achievements:['year'],expertise:['text'],skills:['items'],cv:['url'],pages:['slug'],
};
export function listFields(key:string){return Object.prototype.hasOwnProperty.call(fields,key)?[...new Set([...common,...fields[key]])]:null;}
export function supportsPagedList(key:string){return listFields(key)!==null&&key!=='testimonials';}
export function adminListHref(key:string,paged=false,after?:string){const p=new URLSearchParams();if(paged){p.set('view','paged');if(listCursor(after))p.set('after',after);}return `/admin/content/${encodeURIComponent(key)}${p.size?'?'+p.toString():''}`;}
