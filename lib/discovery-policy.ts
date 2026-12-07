// Plain single-line Markdown labels, not arbitrary stored Markdown or HTML.
export function discoveryText(v:unknown):string{
 return typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().replace(/[\\`*_[\]<>]/g,'\\$&'):'';
}
export function uniqueServices<T extends {id?:string;title:string;text?:string}>(rows:T[]):T[]{
 const seen=new Set<string>();return rows.filter(row=>{const key=row.id?'id:'+row.id:'title:'+row.title.trim().toLowerCase().replace(/\s+/g,' ');if(seen.has(key)||!row.title.trim())return false;seen.add(key);return true;});
}
