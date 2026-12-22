export const templates = ['standard','legal','article','course','service','case-study','landing','resource','faq','custom'] as const;
export type Template = typeof templates[number];
export type Run = { text:string; bold?:boolean; italic?:boolean; href?:string };
export type Block = { kind:'p'|'h2'|'h3'|'ul'|'ol'|'quote'; runs:Run[] } | {kind:'table'; rows:string[][]};
export type PageContent = {title:string; slug:string; template:Template; blocks:Block[]; seoTitle:string; description:string; noindex:boolean; footer:boolean; menu?:boolean; showHeader?:boolean; showFooter?:boolean; updatedAt:number};
export const PAGE_LIMIT = 180_000;
// Static routes and public assets must never be shadowed by a database page.
export const reservedSlugs = new Set(['home','about','activities','admin','api','blog','consulting','contact','cv','faq','media','newsletter','pages','profit-calculator','robots','search','services','site-edit','site-icon','sitemap','terms-of-use','privacy-policy','testimonials','training','books','resources','apply','work-with-me','public','solar-icons','page-templates','llms','icon','favicon']);
export const legalSlug=(slug:string)=>slug==='privacy'||slug==='terms';
export function canCreateSlug(slug:unknown):slug is string{return validSlug(slug)&&!reservedSlugs.has(slug);}
// Preserve old prefixed pages if their handles collide with static routes.
export function pagePath(slug:string){return reservedSlugs.has(slug)?'/pages/'+slug:'/'+slug; }
export function validSlug(slug:unknown):slug is string{return typeof slug==='string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length<=80;}
export function safeHref(v:unknown):string|undefined {
 if(typeof v!=='string'||v.length>2048||/[\x00-\x20\x7f\\]/.test(v))return undefined;
 if(/^\/(?!\/)/.test(v))return v;
 if(/^#[A-Za-z0-9_-]+$/.test(v))return v;
 try{const u=new URL(v); if(['https:','http:','mailto:'].includes(u.protocol)&&!u.username&&!u.password)return v;}catch{} return undefined;
}
export function validatePage(input:unknown):PageContent {
 if(!input||typeof input!=='object')throw Error('Invalid page');
 const x=input as Record<string,unknown>;
 const str=(v:unknown,n:number,required=false)=>{if(typeof v!=='string'||v.length>n||(required&&!v.trim()))throw Error('Invalid or oversized text field');return v;};
 if(!validSlug(x.slug)||!templates.includes(x.template as Template))throw Error('Invalid slug or template');
 if(!Array.isArray(x.blocks)||x.blocks.length>800)throw Error('Too many content blocks');
 const blocks:Block[]=x.blocks.map((b:unknown)=>{
  if(!b||typeof b!=='object')throw Error('Invalid content block'); const o=b as Record<string,unknown>;
  if(o.kind==='table'){
   if(!Array.isArray(o.rows)||o.rows.length>150)throw Error('Invalid table');
   return {kind:'table',rows:o.rows.map(r=>{if(!Array.isArray(r)||r.length>20)throw Error('Invalid table row');return r.map(c=>str(c,4000));})};
  }
  if(!['p','h2','h3','ul','ol','quote'].includes(String(o.kind))||!Array.isArray(o.runs)||o.runs.length>200)throw Error('Invalid paragraph');
  const runs:Run[]=o.runs.map((r:unknown)=>{if(!r||typeof r!=='object')throw Error('Invalid text run');const a=r as Record<string,unknown>;const href=safeHref(a.href);return {text:str(a.text,12000),...(a.bold===true?{bold:true}:{}),...(a.italic===true?{italic:true}:{}),...(href?{href}:{})};});
  return {kind:o.kind as 'p'|'h2'|'h3'|'ul'|'ol'|'quote',runs};
 });
 const page:PageContent={title:str(x.title,160,true).trim(),slug:x.slug,template:x.template as Template,blocks,seoTitle:str(x.seoTitle??'',160),description:str(x.description??'',500),noindex:x.noindex!==false,footer:x.footer===true,menu:x.menu===true&&!legalSlug(x.slug),showHeader:legalSlug(x.slug)||x.showHeader!==false,showFooter:legalSlug(x.slug)||x.showFooter!==false,updatedAt:Date.now()};
 if(new TextEncoder().encode(JSON.stringify(page)).length>PAGE_LIMIT)throw Error('Content exceeds 180 KB. Split the document into several pages.');
 return page;
}
export const blankPage=(slug=''):PageContent=>({title:'',slug,template:'standard',blocks:[],seoTitle:'',description:'',noindex:true,footer:false,menu:false,showHeader:true,showFooter:true,updatedAt:0});
export function blockText(b:Block){return b.kind==='table'?b.rows.map(r=>r.join(' ')).join(' '):b.runs.map(r=>r.text).join('');}

// Firestore does not permit arrays directly nested inside arrays. Store each table row as a map.
export function encodePage(page:PageContent){return {...page,blocks:page.blocks.map(b=>b.kind==='table'?{kind:'table',rows:b.rows.map(cells=>({cells}))}:b)};}
export function decodePage(input:unknown):PageContent {
 if(!input||typeof input!=='object')throw Error('Invalid stored page');
 const raw=input as Record<string,unknown>;
 const blocks=Array.isArray(raw.blocks)?raw.blocks.map(b=>{if(b&&typeof b==='object'&&b.kind==='table'&&Array.isArray(b.rows))return {...b,rows:b.rows.map((row:unknown)=>Array.isArray(row)?row:row&&typeof row==='object'?(row as Record<string,unknown>).cells:row)};return b;}):raw.blocks;
 const page=validatePage({...raw,blocks});
 return {...page,updatedAt:typeof raw.updatedAt==='number'&&Number.isFinite(raw.updatedAt)&&raw.updatedAt>=0&&raw.updatedAt<=8640000000000000?raw.updatedAt:0};
}
