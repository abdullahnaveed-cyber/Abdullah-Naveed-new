import type { Field } from './admin-collections';
import type { Block } from './dynamic-page-policy';
export const richCollections = ['services','courses','posts','work','activities'] as const;
export type Section = 'general'|'content'|'appearance'|'seo'|'advanced'|'visibility';
const contentFields: Record<string,string[]> = {
 services:['overview','audience','deliverables','process','expertInsight','keyTakeaways','serviceAnswers'],
 courses:['overview','audience','outcomes','topics'], posts:['content'], work:['challenge','strategy','execution','results'], activities:['description'],
};
export function fieldSection(collection:string,f:Pick<Field,'name'|'type'|'required'>):Section {
 if(f.name==='noindex'||f.name==='seoTitle'||f.name==='seoDescription')return 'seo';
 if(f.type==='checkbox')return 'visibility';
 if(f.name==='order'||f.name==='slug'||f.name==='serviceReferences')return 'advanced';
 if(f.type==='image'||f.name==='imageAlt'||['videoUrl','videoLayout','videoShape','videoPoster'].includes(f.name))return 'appearance';
 if(contentFields[collection]?.includes(f.name))return 'content';
 return 'general';
}
export type ImportField={name:string;label:string;max:number};
export type ImportProposal={name:string;label:string;value:string;max:number};
const aliases:Record<string,Record<string,string[]>>={
 services:{title:['service name','title'],text:['short description','description','summary'],overview:['overview','full service overview','service overview','about this service'],audience:['who this service is for','who this is for','who it is for','target audience','audience'],deliverables:['deliverables','what is included','what you get','scope of services'],process:['how we work','work process','process','our process'],expertInsight:['expert insight','public expert insight'],keyTakeaways:['key takeaways','public key takeaways'],serviceReferences:['references','supporting references','public supporting references'],serviceAnswers:['faq','faqs','questions and answers','frequently asked questions','public service questions and answers']},
 courses:{title:['course name','title'],summary:['short description','summary'],overview:['course overview','overview','course objective','course objectives'],audience:['target audience','who this course is for','audience'],outcomes:['learning outcomes','outcomes'],duration:['duration','course duration'],delivery:['class format','delivery','delivery format'],topics:['topics','curriculum','syllabus','complete curriculum','complete week wise curriculum']},
 work:{title:['project title','title'],summary:['summary','short description'],client:['client'],category:['category'],challenge:['challenge','problem'],strategy:['strategy','approach'],execution:['execution','implementation','solution'],results:['results','outcomes']},
 activities:{title:['activity title','title'],summary:['short description','summary'],description:['full description','description','overview'],organization:['organization','institute','institute organization'],role:['your role','role'],location:['location']},
 posts:{title:['title'],description:['short description'],category:['category'],content:['article','article content','body']},
};
const defaultField:Record<string,string>={services:'overview',courses:'overview',work:'challenge',activities:'description',posts:'content'};
const normalize=(s:string)=>s.toLowerCase().replace(/^\s*\d+[.)-]?\s*/, '').replace(/[^a-z0-9]+/g,' ').trim();
const textOf=(b:Block)=>b.kind==='table'?b.rows.map(r=>r.join(' | ')).join('\n'):b.runs.map(r=>r.text).join('');
function line(b:Block,markdown:boolean){
 const t=textOf(b).trim();
 if(!markdown||b.kind==='table')return t;
 return ({h2:'## ',h3:'### ',ul:'- ',ol:'1. ',quote:'> ',p:''} as const)[b.kind]+t;
}
export function planDocumentImport(collection:string,doc:{title:string;blocks:Block[];warnings:string[]},fields:ImportField[]){
 const map=aliases[collection];if(!map)throw Error('Word import is unavailable for this collection.');
 const vals=new Map<string,string[]>();const unmatched:string[]=[];const warnings=[...doc.warnings];
 const add=(key:string,value:string)=>{if(!value.trim())return;vals.set(key,[...(vals.get(key)??[]),value.trim()]);};
 let current=defaultField[collection];let faqPair:string[]=[];const flushFaq=()=>{if(faqPair.length){if(faqPair.length>=2)add('serviceAnswers',faqPair.join('\n'));else unmatched.push(...faqPair);faqPair=[];}};
 if(doc.title)add('title',doc.title);
 for(const b of doc.blocks){
  const t=textOf(b).trim();if(!t)continue;
  if(b.kind==='h2'||b.kind==='h3'){
   const name=normalize(t);const match=Object.entries(map).find(([,names])=>names.includes(name));
   // Blog headings normally belong to the article, not to admin metadata.
   if(match && (collection!=='posts'||b.kind==='h2')){flushFaq();current=match[0];continue;}
   if(current==='serviceAnswers'&&(b.kind==='h3'||t.endsWith('?'))){flushFaq();faqPair=[t];continue;}
   if(collection==='posts'){add('content',line(b,true));current='content';continue;}
   if(b.kind==='h2'){flushFaq();current='';unmatched.push(t);continue;}
  }
  if(!current){unmatched.push(t);continue;}
  if(current==='serviceAnswers'){if(t.endsWith('?')){flushFaq();faqPair=[t];}else if(faqPair.length){faqPair.push(t);}else unmatched.push(t);continue;}
  if(current==='serviceReferences'&&b.kind!=='table'){
   const links=b.runs.map(r=>r.href).filter((h):h is string=>!!h);
   if(links.length){links.forEach(h=>add(current,h));continue;}
  }
  add(current,line(b,collection==='posts'&&current==='content'));
 }
 flushFaq();
 const proposals:ImportProposal[]=fields.flatMap(f=>{const chunks=vals.get(f.name);if(!chunks?.length)return [];const sep=['deliverables','keyTakeaways','serviceReferences','outcomes'].includes(f.name)?'\n':'\n\n';return [{...f,value:chunks.join(sep)}];});
 for(const [k,v] of vals)if(!fields.some(f=>f.name===k))unmatched.push(...v);
 if(unmatched.length)warnings.push('Some sections did not match a supported field. Copy them manually from the unassigned content below.');
 if(doc.blocks.some(b=>b.kind==='table'))warnings.push('Tables become text rows in these legacy record fields. Use Pages for structured table layouts.');
 if(collection==='courses'&&proposals.some(p=>p.name==='topics'))warnings.push('Course topics are private in the existing course model. Do not expect this field to appear on the public page.');
 warnings.push('Word text formatting is simplified to match these existing record fields.');
 warnings.push('Existing fields are not changed until you select and apply the imported values. Review formatting, links and FAQ pairs before saving.');
 return {proposals,unmatched:unmatched.join('\n\n'),warnings};
}
