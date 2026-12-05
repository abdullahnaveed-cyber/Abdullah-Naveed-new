import {decodeRich,serializeRich} from './rich-content';
// Only collections whose public readers enforce published=false can be duplicated safely.
export const canDuplicate = (key: unknown): key is 'posts'|'activities' => key === 'posts' || key === 'activities';
const shared = ['title','category','date','image','seoTitle','seoDescription','tags'];
export function draftCopy(key:'posts'|'activities',data:Record<string,unknown>,slug:string){
 const allowed = [...shared,...(key==='posts'?['description','content']:['organization','role','location','summary','description','videoUrl'])];
 const result:Record<string,unknown>={};
 for(const field of allowed) if(typeof data[field]==='string')result[field]=data[field];
 const rich=decodeRich(data.richBody);if(rich!==null)result.richBody=serializeRich(rich);
 return {...result,slug,published:false,...(key==='activities'?{featured:false,includeInCv:false}:{})};
}
