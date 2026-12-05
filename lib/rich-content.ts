import { validatePage, blockText, safeHref, type Block } from './dynamic-page-policy';
export const richKeys = ['services','courses','posts','work','activities'] as const;
export type RichKey = typeof richKeys[number];
export function isRichKey(k: string): k is RichKey { return (richKeys as readonly string[]).includes(k); }
export function cleanBlocks(value:unknown):Block[]{return validatePage({title:'Content',slug:'content',template:'standard',blocks:value,seoTitle:'',description:'',noindex:true,footer:false}).blocks;}
export function decodeRich(value:unknown):Block[]|null { if(typeof value!=='string'||!value||value.length>180000)return null;try{return cleanBlocks(JSON.parse(value));}catch{return null;} }
export function serializeRich(blocks:unknown){return JSON.stringify(cleanBlocks(blocks));}
export function plainBody(blocks:Block[]){return blocks.map(b=>b.kind==='table'?b.rows.map(r=>r.join(' | ')).join('\n'):blockText(b)).join('\n\n');}
const text=(x:unknown)=>typeof x==='string'?x:'';
const heading=(v:string):Block=>({kind:'h2',runs:[{text:v}]});
const para=(v:string):Block=>({kind:'p',runs:[{text:v}]});
export function legacyBlocks(k:RichKey,v:Record<string,unknown>):Block[]{
 const stored=decodeRich(v.richBody);if(stored!==null)return stored;
 const out:Block[]=[];
 const section=(name:string,title:string,list=false)=>{const val=text(v[name]).trim();if(!val)return;out.push(heading(title));for(const p of val.split(list?/\r?\n/:/\n\s*\n/).filter(s=>s.trim()))out.push(list?{kind:'ul',runs:[{text:p.trim()}]}:para(p));};
 if(k==='services'){section('overview','About this service');section('audience','Who this is for');section('deliverables','What is included',true);section('process','How we work');section('expertInsight','Expert insight');section('keyTakeaways','Key takeaways',true);section('serviceAnswers','Questions and answers');const refs=text(v.serviceReferences).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(refs.length){out.push(heading('Supporting references'));for(const url of refs){const href=safeHref(url);out.push({kind:'ul',runs:[{text:url,...(href?{href}:{})}]});}}}
 if(k==='courses'){section('overview','About this course');section('audience','Who this course is for');section('outcomes','What you can learn',true);}
 if(k==='work'){section('challenge','Challenge');section('strategy','Strategy');section('execution','Execution');section('results','Results');}
 if(k==='activities')for(const p of text(v.description).split(/\n+/).filter(s=>s.trim()))out.push(para(p));
 if(k==='posts')for(const raw of text(v.content).split(/\r?\n/)){const line=raw.trim();if(!line)continue;const h=/^(#{2,3})\s+(.+)$/.exec(line),u=/^[-*]\s+(.+)$/.exec(line),o=/^\d+[.)]\s+(.+)$/.exec(line);const body=h?.[2]||u?.[1]||o?.[1]||line;const runs: import('./dynamic-page-policy').Run[]=[];const re=/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\))/g;let last=0;for(const m of body.matchAll(re)){const i=m.index??0;if(i>last)runs.push({text:body.slice(last,i)});const x=m[0];if(x.startsWith('**'))runs.push({text:x.slice(2,-2),bold:true});else if(x.startsWith('*'))runs.push({text:x.slice(1,-1),italic:true});else{const link=/^\[([^\]]+)\]\(([^)]+)\)$/.exec(x);const href=safeHref(link?.[2]);runs.push({text:link?.[1]||x,...(href?{href}:{})});}last=i+x.length;}if(last<body.length)runs.push({text:body.slice(last)});out.push({kind:h?(h[1].length===2?'h2':'h3'):u?'ul':o?'ol':'p',runs});}
 return out;
}
// Legacy fields remain in Firestore, and are never silently overwritten by the new editor.
export const legacyPublicFields:Record<RichKey,string[]>={services:['overview','audience','deliverables','process','expertInsight','keyTakeaways','serviceReferences','serviceAnswers'],courses:['overview','audience','outcomes'],posts:['content'],work:['challenge','strategy','execution','results'],activities:['description']};
export function markdownMirror(blocks:Block[]):string {return blocks.map(b=>{if(b.kind==='table')return b.rows.map(r=>r.join(' | ')).join('\n');const t=blockText(b);return ({h2:'## ',h3:'### ',ul:'- ',ol:'1. ',quote:'',p:''} as const)[b.kind]+t;}).join('\n\n');}
