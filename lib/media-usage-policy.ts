// Content forms store copies, not shared media references. This inventory identifies exact copies only.
export const usageCollections={
 courses:['image','iconUrl'],services:['image','icon','iconUrl'],work:['image'],posts:['image'],activities:['image'],activityPhotos:['image'],
 certifications:['image'],affiliations:['logo'],testimonials:['image','videoPoster'],studentProjects:['image'],
 problems:['iconUrl'],education:['iconUrl'],roles:['iconUrl'],expertise:['iconUrl'],skills:['iconUrl'],achievements:['iconUrl'],
} as const;
export type UsageCollection=keyof typeof usageCollections;
export const usageCollection=(v:unknown):v is UsageCollection=>typeof v==='string'&&Object.prototype.hasOwnProperty.call(usageCollections,v);
export const USAGE_PAGE_SIZE=10;
export function matchingFields(key:UsageCollection,record:Record<string,unknown>,image:string):string[]{
 if(!image||!image.startsWith('data:image/'))return [];
 return usageCollections[key].filter(field=>record[field]===image);
}
export function usageRecordHref(key:UsageCollection,id:string){return key==='studentProjects'?`/admin/student-portfolio?edit=${encodeURIComponent(id)}`:`/admin/content/${key}/${encodeURIComponent(id)}`;}
