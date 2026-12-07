export type ImportCollection = 'courses' | 'services';
export type BatchChange = {id:string;kind:'created'|'updated';revisionId?:string};
export const validBatchId=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9]{20}$/.test(v);
export const validRecordId=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
export const importCollection=(v:unknown):v is ImportCollection=>v==='courses'||v==='services';
export function readBatchChanges(value:unknown):BatchChange[]|null{
 if(!Array.isArray(value)||!value.length||value.length>100)return null;
 const ids=new Set<string>(),out:BatchChange[]=[];
 for(const item of value){
  if(!item||typeof item!=='object'||!validRecordId(item.id)||ids.has(item.id))return null;
  if(item.kind==='created'&&item.revisionId===undefined)out.push({id:item.id,kind:'created'});
  else if(item.kind==='updated'&&validBatchId(item.revisionId))out.push({id:item.id,kind:'updated',revisionId:item.revisionId});
  else return null;
  ids.add(item.id);
 }
 return out;
}
// Compare Firestore timestamps without converting to millisecond precision.
export function sameTimestamp(a:unknown,b:unknown):boolean{
 const stamp=(v:unknown):v is {seconds:number;nanoseconds:number}=>!!v&&typeof v==='object'&&Number.isInteger((v as {seconds?:number}).seconds)&&Number.isInteger((v as {nanoseconds?:number}).nanoseconds);
 return stamp(a)&&stamp(b)&&a.seconds===b.seconds&&a.nanoseconds===b.nanoseconds;
}
export function unchangedSinceImport(record:Record<string,unknown>,batchId:string,recordWriteTime:unknown,batchWriteTime:unknown,batchCreatedAt:unknown){
 return record.importBatchId===batchId&&sameTimestamp(record.updatedAt,batchCreatedAt)&&sameTimestamp(recordWriteTime,batchWriteTime);
}
export function restoredDraft(collection:ImportCollection,snapshot:Record<string,unknown>,current:Record<string,unknown>){
 // Preserve stable URLs; never automatically publish a restored version.
 const base={...snapshot,slug:current.slug??snapshot.slug??''};
 if(collection==='courses')return {...base,hidden:true,published:false,visible:false,admissionOpen:false};
 return {...base,publishDetail:false,showConsulting:false,showWorkWithMe:false,noindex:true};
}
