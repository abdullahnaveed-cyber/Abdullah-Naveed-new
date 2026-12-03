// Read-only discovery. Never execute, download or install WordPress plugin code.
import { cleanSearch } from './app-catalog';
export type DirectoryPlugin={slug:string;name:string;description:string;url:string};
function text(v:unknown,max:number){return typeof v==='string'?v.replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim().slice(0,max):'';}
export function parseDirectory(data:unknown):DirectoryPlugin[]{
 if(!data||typeof data!=='object'||!Array.isArray((data as {plugins?:unknown}).plugins))throw Error('Invalid directory response');
 const rows=(data as {plugins:unknown[]}).plugins;
 return rows.slice(0,12).flatMap(row=>{
  if(!row||typeof row!=='object')return [];
  const p=row as Record<string,unknown>; const slug=typeof p.slug==='string'?p.slug:'';
  if(!/^[a-z0-9][a-z0-9-]{0,119}$/.test(slug))return [];
  const name=text(p.name,120)||slug;
  return [{slug,name,description:text(p.short_description,300),url:`https://wordpress.org/plugins/${slug}/`}];
 });
}
export async function searchWordPress(query:string):Promise<{plugins:DirectoryPlugin[];error:boolean}>{
 const q=cleanSearch(query);if(q.length<2)return {plugins:[],error:false};
 try{
  const url=new URL('https://api.wordpress.org/plugins/info/1.2/');
  url.search=new URLSearchParams({action:'query_plugins','request[search]':q,'request[per_page]':'12','request[page]':'1','request[fields][short_description]':'1'}).toString();
  const res=await fetch(url,{headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(4500),cache:'no-store'});
  if(!res.ok)throw Error('Directory unavailable');
  // Limit response size before parsing third-party data.
  const reader=res.body?.getReader();if(!reader)throw Error('Empty response');let size=0;const chunks:Uint8Array[]=[];
  for(;;){const {done,value}=await reader.read();if(done)break;if(value){size+=value.byteLength;if(size>1_000_000){await reader.cancel();throw Error('Response too large');}chunks.push(value);}}
  const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
  return {plugins:parseDirectory(JSON.parse(new TextDecoder().decode(bytes))),error:false};
 }catch{return {plugins:[],error:true};}
}
