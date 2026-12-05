import {isCalendarDate} from './admin-dates';
import {draftRestoration,recoveryId} from './content-recovery-policy';
import {SERVICE_SLUG} from './service-path';
import {parseServiceAnswers} from './service-answers';
import {decodeRich,serializeRich,plainBody,markdownMirror} from './rich-content';
export const transferCollections=['posts','activities','affiliations','faqs','seoFaqs','services','problems'] as const;
export type TransferCollection=typeof transferCollections[number];
export const MAX_TRANSFER_ROWS=20;
export const MAX_TRANSFER_BYTES=1_800_000;
export const canTransfer=(key:unknown):key is TransferCollection=>transferCollections.some(k=>k===key);
const categories=['Workshops','Guest Sessions','Alumni Meetups','Academic Activities','Seminars & Conferences','Corporate Training','Community Engagement','Achievements'];
const common={slug:80,title:150,date:10,category:80,seoTitle:300,seoDescription:300,tags:2000};
const fields:Record<TransferCollection,Record<string,number>>={
 posts:{...common,title:140,category:40,description:300,content:50000},
 activities:{...common,organization:150,role:100,location:150,summary:350,description:20000},
 affiliations:{name:120,status:10,href:500},faqs:{q:200,a:800},seoFaqs:{q:200,a:800},
 services:{title:120,text:400,slug:60,overview:12000,audience:2000,deliverables:4000,process:6000,expertInsight:4000,keyTakeaways:3000,serviceReferences:4000,serviceAnswers:20000,imageAlt:200,seoTitle:300,seoDescription:300,tags:2000},
 problems:{title:120,text:300},
};
const required:Record<TransferCollection,string[]>={posts:['slug','title','date','category','description','content'],activities:['slug','title','date','category','summary','description'],affiliations:['name','status'],faqs:['q','a'],seoFaqs:['q','a'],services:['title','text'],problems:['title','text']};
const slugKey=(key:TransferCollection)=>key==='posts'||key==='activities';
const supportsRich=(key:TransferCollection)=>slugKey(key)||key==='services';
export function transferRecordId(key:TransferCollection,row:Record<string,unknown>):string{return String(row[slugKey(key)?'slug':'id']);}
export function transferRecordData(key:TransferCollection,row:Record<string,unknown>){const {id: _id,...data}=row;return slugKey(key)?data:{...data,order:0};}
export function exportRecord(key:TransferCollection,id:string,record:Record<string,unknown>){
 const row:Record<string,string>={[slugKey(key)?'slug':'id']:id};
 for(const field of Object.keys(fields[key]))if(!(slugKey(key)&&field==='slug')&&typeof record[field]==='string')row[field]=record[field] as string;
 if(supportsRich(key)){const rich=decodeRich(record.richBody);if(rich!==null)row.richBody=serializeRich(rich);}
 return row;
}
function httpsUrl(s:string){try{const url=new URL(s);return url.protocol==='https:'&&!url.username&&!url.password&&!!url.hostname;}catch{return false;}}
export function parseTransfer(key:TransferCollection,raw:string):{rows:Record<string,string|boolean>[];error?:string}{
 const invalid=(error:string)=>({rows:[],error});
 if(Buffer.byteLength(raw,'utf8')>MAX_TRANSFER_BYTES)return invalid('File exceeds 1.8 MB.');
 let value:unknown;try{value=JSON.parse(raw);}catch{return invalid('Invalid JSON file.');}
 if(!value||typeof value!=='object'||Array.isArray(value))return invalid('Expected a website content export.');
 const file=value as Record<string,unknown>;
 if(file.format!=='website-content-v1'||file.collection!==key||!Array.isArray(file.records)||file.records.length<1||file.records.length>MAX_TRANSFER_ROWS)return invalid('Choose the matching collection and 1–20 records.');
 const rows:Record<string,string|boolean>[]=[],seen=new Set<string>();
 for(const [i,entry] of file.records.entries()){
  const error=(s:string)=>invalid(`Record ${i+1}: ${s}`);
  if(!entry||typeof entry!=='object'||Array.isArray(entry))return error('Invalid record.');
  const row=entry as Record<string,unknown>,data:Record<string,string|boolean>={};
  if(supportsRich(key)&&row.richBody!==undefined){const rich=decodeRich(row.richBody);if(rich===null)return error('Invalid description');data.richBody=serializeRich(rich);if(key==='posts'||key==='activities'){const mirror=key==='posts'?markdownMirror(rich):plainBody(rich);if(!mirror.trim()||mirror.length>(key==='posts'?50000:20000))return error('Invalid description length');row[key==='posts'?'content':'description']=mirror;}}
  for(const [field,max] of Object.entries(fields[key])){
   const v=row[field];if(v===undefined&&!required[key].includes(field))continue;
   if(typeof v!=='string'||v.trim().length>max||(required[key].includes(field)&&!v.trim()))return error(`Invalid ${field}.`);
   data[field]=v.trim();
  }
  if(!slugKey(key)){if(!recoveryId(row.id))return error('Invalid record ID.');data.id=row.id;}
  const id=transferRecordId(key,data);
  if(!recoveryId(id)||seen.has(id)||(slugKey(key)&&!SERVICE_SLUG.test(id)))return error('Invalid or duplicate record ID.');
  if(slugKey(key)&&!isCalendarDate(String(data.date)))return error('Invalid calendar date.');
  if(key==='activities'&&!categories.includes(String(data.category)))return error('Invalid activity category.');
  if(key==='affiliations'&&(!['current','past'].includes(String(data.status))||(data.href&&!httpsUrl(String(data.href)))))return error('Invalid association or website URL.');
  if(key==='services'&&data.slug&&!SERVICE_SLUG.test(String(data.slug)))return error('Invalid service URL handle.');
  if(key==='services'&&parseServiceAnswers(data.serviceAnswers).error)return error('Invalid public service questions and answers.');
  if(typeof data.serviceReferences==='string'&&data.serviceReferences.split(/\n/).map(v=>v.trim()).filter(Boolean).some(v=>!httpsUrl(v)))return error('Invalid supporting reference URL.');
  if(typeof data.tags==='string'){const tags=data.tags.split(/[,\n]/).map(t=>t.trim()).filter(Boolean);if(tags.length>30||tags.some(t=>t.length>40))return error('Invalid tags.');}
  seen.add(id);rows.push(draftRestoration(key,data) as Record<string,string|boolean>);
 }
 return {rows};
}
