// Spreadsheet-safe export of already-loaded admin list columns, not private raw documents.
export type ListExportRow={id:string;title:string;meta:string;status:string;rating?:number|null;tags?:string[]};
export function csvCell(value:unknown){let text=String(value??'');if(/^[\s\uFEFF]*[=+@-]/u.test(text)||/^[\t\r\n]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';}
export function listCsv(rows:ListExportRow[]){return '\uFEFF'+[['ID','Title','Details','Status','Rating','Tags'],...rows.map(r=>[r.id,r.title,r.meta,r.status,r.rating??'',(r.tags??[]).join(', ')])].map(r=>r.map(csvCell).join(',')).join('\r\n');}
