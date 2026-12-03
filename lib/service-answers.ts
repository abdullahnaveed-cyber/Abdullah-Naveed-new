// Each non-empty block contains a question on the first line and its answer below.
export type ServiceAnswer = { q:string; a:string };
export function parseServiceAnswers(value:unknown): {items:ServiceAnswer[];error?:string} {
  if(typeof value!=='string'||!value.trim())return {items:[]};
  const blocks=value.trim().replace(/\r\n?/g,'\n').split(/\n[ \t]*\n+/).filter(b=>b.trim());
  if(blocks.length>20)return {items:[],error:'Add up to 20 public service questions.'};
  const items:ServiceAnswer[]=[];const seen=new Set<string>();
  for(const block of blocks){const [first,...rest]=block.split('\n');const q=first.trim(),a=rest.join('\n').trim();const key=q.toLowerCase().replace(/\s+/g,' ');
    if(!q||!a||q.length>200||a.length>1500)return {items:[],error:'Each question needs an answer. Use up to 200 characters for the question and 1500 for its answer.'};
    if(seen.has(key))return {items:[],error:'Remove duplicate service questions.'};seen.add(key);items.push({q,a});}
  return {items};
}
export function serviceReferences(value:unknown):string[]{
  if(typeof value!=='string')return [];
  return [...new Set(value.split(/\r?\n/).map(v=>v.trim()).filter(Boolean))].filter(v=>{try{const u=new URL(v);return u.protocol==='https:'&&!!u.hostname&&!u.username&&!u.password;}catch{return false;}});
}
