import {slugify} from './slug';
export function adminCourseSlug(d:Record<string,unknown>,id:string){return typeof d.slug==='string'&&d.slug?d.slug:slugify(typeof d.title==='string'?d.title:'')||id;}
export function validCourseSlug(v:string){return /^[a-z0-9-]{1,120}$/.test(v)&&/[a-z0-9]/.test(v);}
export function courseDraftInput(form:FormData){
 const title=form.get('title'),summary=form.get('summary'),input=form.get('slug');
 if(typeof title!=='string'||!title.trim()||title.trim().length>100||typeof summary!=='string'||!summary.trim()||summary.trim().length>1000||typeof input!=='string')return null;
 const slug=input.trim()||slugify(title.trim());if(!validCourseSlug(slug))return null;
 return {title:title.trim(),summary:summary.trim(),slug,hidden:true,published:false,visible:false,admissionOpen:false};
}
