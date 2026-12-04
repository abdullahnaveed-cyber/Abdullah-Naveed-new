import {isCalendarDate} from './admin-dates';
export const transferCollections=['posts','activities'] as const;
export type TransferCollection=typeof transferCollections[number];
export const MAX_TRANSFER_ROWS=20;
export const MAX_TRANSFER_BYTES=1_800_000;
export const canTransfer=(key:unknown):key is TransferCollection=>transferCollections.some(k=>k===key);
const categories=['Workshops','Guest Sessions','Alumni Meetups','Academic Activities','Seminars & Conferences','Corporate Training','Community Engagement','Achievements'];
const common={slug:80,title:150,date:10,category:80,seoTitle:300,seoDescription:300,tags:2000};
const fields={posts:{...common,title:140,category:40,description:300,content:50000},activities:{...common,organization:150,role:100,location:150,summary:350,description:20000}};
const required={posts:['slug','title','date','category','description','content'],activities:['slug','title','date','category','summary','description']};
export function exportRecord(key:TransferCollection,id:string,record:Record<string,unknown>){
  const row:Record<string,string>={slug:id};
  for(const field of Object.keys(fields[key]))if(field!=='slug'&&typeof record[field]==='string')row[field]=record[field] as string;
  return row;
}
export function parseTransfer(key:TransferCollection,raw:string):{rows:Record<string,string|boolean>[];error?:string}{
  const invalid=(error:string)=>({rows:[],error});
  if(Buffer.byteLength(raw,'utf8')>MAX_TRANSFER_BYTES)return invalid('File exceeds 1.8 MB.');
  let value:unknown;try{value=JSON.parse(raw);}catch{return invalid('Invalid JSON file.');}
  if(!value||typeof value!=='object'||Array.isArray(value))return invalid('Expected a website content export.');
  const file=value as Record<string,unknown>;
  if(file.format!=='website-content-v1'||file.collection!==key||!Array.isArray(file.records)||file.records.length<1||file.records.length>MAX_TRANSFER_ROWS)return invalid('Choose the matching collection and 1–20 records.');
  const rows:Record<string,string|boolean>[]=[],seen=new Set<string>();
  for(const [i,row] of file.records.entries()){
    const error=(s:string)=>invalid(`Record ${i+1}: ${s}`);
    if(!row||typeof row!=='object'||Array.isArray(row))return error('Invalid record.');
    const data:Record<string,string|boolean>={};
    for(const [field,max] of Object.entries(fields[key])){
      const v=row[field];if(v===undefined&&!required[key].includes(field))continue;
      if(typeof v!=='string'||v.trim().length>max||(required[key].includes(field)&&!v.trim()))return error(`Invalid ${field}.`);
      data[field]=v.trim();
    }
    const slug=String(data.slug);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||seen.has(slug))return error('Invalid or duplicate slug.');
    if(!isCalendarDate(String(data.date)))return error('Invalid calendar date.');
    if(key==='activities'&&!categories.includes(String(data.category)))return error('Invalid activity category.');
    if(typeof data.tags==='string'){const tags=data.tags.split(/[,\n]/).map(t=>t.trim()).filter(Boolean);if(tags.length>30||tags.some(t=>t.length>40))return error('Invalid tags.');}
    seen.add(slug);rows.push({...data,published:false,...(key==='activities'?{featured:false,includeInCv:false}:{})});
  }
  return {rows};
}
