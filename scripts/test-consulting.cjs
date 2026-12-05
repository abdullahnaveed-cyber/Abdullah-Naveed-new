const pageFixtures=require('./page-test-fixtures.cjs');
// Run from the project root with node scripts/test-consulting.cjs after npm install.
// Exercises the actual server page with mocked readers/JSX, not a Next.js production build.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fragment = Symbol('fragment');
const jsx = (type, props) => ({type, props:props || {}});
const el = (type, props) => jsx(type, props);
const escape = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function render(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (Array.isArray(node)) return node.map(render).join('');
  if (typeof node !== 'object') return escape(node);
  const {type,props} = node;
  if (type === fragment) return render(props.children);
  if (typeof type === 'function') return render(type(props));
  const attrs = Object.entries(props).filter(([k,v])=>k!=='children'&&k!=='key'&&v!=null&&v!==false).map(([k,v])=>` ${k==='className'?'class':k}="${escape(v)}"`).join('');
  if (['img','br','hr','input'].includes(type)) return `<${type}${attrs}>`;
  return `<${type}${attrs}>${render(props.children)}</${type}>`;
}
const compile = file => {
  const r = ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022},reportDiagnostics:true,fileName:file});
  assert.equal(r.diagnostics.length,0,`Syntax errors in ${file}`);
  return r.outputText;
};
function load(file, dependencies = {}) {
  const mod = {exports:{}};
  new Function('require','module','exports',compile(file))(name=>{if(Object.hasOwn(pageFixtures,name))return pageFixtures[name];if(Object.hasOwn(dependencies,name))return dependencies[name];throw Error('Unexpected import '+name);},mod,mod.exports);
  return mod.exports;
}
const icons = load('lib/smart-icons.ts');
const home = load('lib/home-content.ts');
const problems = load('lib/problems.ts');
const css = fs.readFileSync('app/consulting/consulting.module.css','utf8');
const classes = new Set([...css.matchAll(/\.([A-Za-z][\w-]*)/g)].map(m=>m[1]));
const source = fs.readFileSync('app/consulting/page.tsx','utf8');
for (const [,name] of source.matchAll(/styles\.(\w+)/g)) assert(classes.has(name),`Missing CSS class ${name}`);
const cfg = {consultingTitle:'Brand strategy and AI marketing consulting',consultingIntro:'I help business owners build a clear brand and a marketing system that uses AI where it saves time. We start with strategy, set up the AI-assisted workflows, then measure growth.',step1Title:'Strategy',step1Text:'Define positioning and audience.',step2Title:'AI Systems',step2Text:'Build practical AI-assisted workflows.',step3Title:'Growth',step3Text:'Measure what works and improve.',methodName:'How it works',biz1Title:'Old visual-editor title'};
const fixture = {cfg, services:[{title:'Brand strategy',text:'Define who you serve and what sets you apart.',iconMode:'manual',iconName:'target'},{title:'Shared AI marketing systems',text:'Make content and campaigns work together.',workWithMe:true,detailPath:'/services/shared-ai'},{title:'E-commerce growth',text:'Improve the online store and customer journey.'},{title:' ',text:'Blank service'}], problems:{source:'firestore',business:[{title:'Saved business title',text:'Business problem from Firestore.'},{title:'AI automation',text:'Time-consuming manual workflows.'},{title:'Brand inconsistency',text:'A clearer message for customers.'}],students:[{title:'Student-only problem',text:'Not a consulting problem.'}]},faqs:[{q:'What does consulting include?',a:'A strategy and actionable plan.'},{q:'Incomplete FAQ',a:''}],work:[{id:'project-1',title:'Portfolio project',category:'Marketing',client:'Example client',summary:'A project description.'},{id:'private-home',title:'Excluded preview',hideOnHome:true}],feedback:{client:[{name:'Client example',showConsulting:true,quote:'Example feedback for testing.',role:'Business owner',rating:4},{name:'Unrated client',showConsulting:true,quote:'An unrated testimonial.'},{name:'Unrelated client',quote:'Agency review.'}],student:[{name:'Student only',showConsulting:true,quote:'Not consulting feedback.'}]},page:null};
function icon({size=24,...props}) {return el('svg',{width:size,height:size,viewBox:'0 0 24 24',...props,children:el('circle',{cx:12,cy:12,r:8,fill:'none',stroke:'currentColor','stroke-width':1.6})});}
async function page(data) {
 const reader = {getServices:async p=>{assert.equal(p,'consulting');return data.services;},getFaqs:async p=>{assert.equal(p,'consulting');return data.faqs;},getProblems:async()=>data.problems,getWork:async()=>data.work,getAudienceTestimonials:async()=>data.feedback};
 const fakeIcons = Object.fromEntries(['ArrowDown','ArrowRight','ArrowUpRight','Briefcase','ChevronDown','Quote','Star','UserRound'].map(k=>[k,icon]));
 const route = load('app/consulting/page.tsx',{
  'react/jsx-runtime':{jsx,jsxs:jsx,Fragment:fragment},'next/link':{default:({children,...p})=>el('a',{...p,children})},'next/navigation':{notFound:()=>{throw Error('NOT_FOUND');}},'@/components/icons/FilledIcons':fakeIcons,
  '@/lib/seo':{buildMetadata:x=>x},'@/lib/jsonld':{breadcrumb:x=>x,faqLd:x=>x},'@/components/JsonLd':{JsonLd:({data})=>el('script',{type:'application/ld+json',children:JSON.stringify(data)})},'@/components/EditableSection':{EditableSection:({children,id})=>el('div',{'data-edit-section':id,children})},
  '@/components/icons/SmartIcon':{SmartIcon:({title,context='service',secondary='',fields={},legacyUrl,size})=>el('span',{'data-test-icon':icons.resolveIcon(fields,title,context,secondary,legacyUrl).name,children:icon({size})})},'@/lib/content':reader,'@/lib/settings':{getSettings:async()=>data.cfg},'@/lib/problems':problems,'@/lib/pages':{getPage:async()=>data.page},'@/lib/home-content':home,'./consulting.module.css':{default:Object.fromEntries([...classes].map(c=>[c,c]))}
 });
 assert.equal(route.revalidate,60); assert.equal((await route.generateMetadata()).path,'/consulting');
 return render(await route.default());
}
(async()=>{
 const html=await page(fixture);
 assert.match(html,/Growth has stalled/);assert.match(html,/Business growth &amp; direction/);assert.match(html,/Shared AI marketing systems/);assert.match(html,/href="\/services\/shared-ai"/);assert.match(html,/Client example/);assert.doesNotMatch(html,/Unrelated client|Need strategy or implementation|href="\/work-with-me"|Saved business title/);assert.doesNotMatch(html,/Old visual-editor title|Student-only problem|Student only|Excluded preview|Blank service|Incomplete FAQ/);
 assert.doesNotMatch(html,/Portfolio project|href="\/work-with-me\/project-1"/);assert.match(html,/href="\/contact\?topic=consulting"/);
 assert.match(html,/data-cta="consulting-hero"/);assert.match(html,/data-cta="consulting-band"/);assert.match(html,/data-edit-section="consulting"/);
 assert.match(html,/data-test-icon="target"/);assert.match(html,/data-test-icon=/);
 assert.equal((html.match(/out of 5 stars/g)||[]).length,1);assert.match(html,/4 out of 5 stars/);
 assert.equal((html.match(/<h1\b/g)||[]).length,1);
 for(const [,id] of html.matchAll(/href="#([\w-]+)"/g))assert.match(html,new RegExp(`id="${id}"`));
 const empty=await page({...fixture,cfg:{...cfg,step1Title:'',step2Title:'',step3Title:''},services:[],problems:{source:'firestore',business:[],students:[]},faqs:[],work:[],feedback:{client:[],student:[]}});
 assert.doesNotMatch(empty,/id="(?:selected-work|client-feedback|faq)"|href="#(?:selected-work|client-feedback|faq)"/);assert.match(empty,/id="services"/);assert.match(empty,/id="outcomes"/);
 const cleared=await page({...fixture,cfg:{...cfg,consultingTitle:"",consultingIntro:"",copy_consulting_advisory_intro:"",copy_consulting_advisory_challenges:"",copy_consulting_advisory_process:"",copy_consulting_advisory_area1_title:""}});
 assert.doesNotMatch(cleared,/id="(?:problems|process)"|href="#(?:problems|process)"|Business growth &amp; direction|I help business owners and leadership teams/);assert.match(cleared,/Make better business decisions/);
 assert.match(empty,/data-cta="consulting-band"/);
 await assert.rejects(()=>page({...fixture,page:{visible:false}}),/NOT_FOUND/);
 console.log('Consulting page mock checks passed (data filtering, visibility, links, icons, ratings, edit hook, metadata, empty states).');
 if(process.env.CONSULTING_PREVIEW) fs.writeFileSync(process.env.CONSULTING_PREVIEW,html);
})().catch(e=>{console.error(e);process.exitCode=1;});
