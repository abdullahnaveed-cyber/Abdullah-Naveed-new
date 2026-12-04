const pageFixtures=require('./page-test-fixtures.cjs');
// Isolated source/JSX tests. Does not connect to Firebase or run Next.js.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const element = (type, props) => ({ type, props: props || {} });
const Fragment = Symbol('Fragment');
function load(rel, stubs = {}) {
  const file = path.join(root, rel);
  const out = ts.transpileModule(fs.readFileSync(file,'utf8'), { fileName:file, reportDiagnostics:true, compilerOptions:{ target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS, jsx:ts.JsxEmit.ReactJSX, esModuleInterop:true } });
  assert.deepEqual((out.diagnostics || []).filter(d=>d.category===ts.DiagnosticCategory.Error), []);
  const m = { exports:{} };
  new Function('require','module','exports',out.outputText)(key => {
    if (key === 'react/jsx-runtime') return {jsx:element,jsxs:element,Fragment};
    if (key in stubs) return stubs[key]; if(Object.hasOwn(pageFixtures,key))return pageFixtures[key]; if(key==='@/lib/settings')return {getSettings:async()=>pageFixtures['@/components/edit/SiteText'].useSiteCopy()}; if(key==='./TestimonialVideo')return {__esModule:true,default:()=>null}; if(key==='next/link')return {__esModule:true,default:p=>element('a',p)}; if(key==='./testimonial-video'||key==='@/lib/testimonial-video')return load('lib/testimonial-video.ts');
    throw new Error('Unexpected module: '+key);
  },m,m.exports);
  return m.exports;
}
function walk(node) {
  if (Array.isArray(node)) return node.flatMap(walk);
  if (node == null || typeof node === 'boolean') return [];
  if (typeof node !== 'object') return [node];
  if (typeof node.type === 'function') return walk(node.type(node.props));
  return [node,...walk(node.props.children)];
}
const text = node => walk(node).filter(n=>typeof n==='string').join(' ');
const select = (node,type) => walk(node).filter(n=>n?.type===type);
async function main() {
  const {testimonialStatus:s} = load('lib/testimonial-visibility.ts');
  assert.equal(s({name:'Client',quote:'Feedback'}),'visible');
  assert.equal(s({name:'Client',quote:'Feedback',hidden:true}),'hidden');
  assert.equal(s({name:' ',quote:'Feedback'}),'incomplete');
  assert.equal(s({name:'Client',quote:' '}),'incomplete');
  let stored = {homeHidden:'guide,testimonials,faq',homeOrder:'hero,faq,guide'};
  let authorized = true, writes = 0;
  const ref = {};
  const revalidated=[];
  const actions = load('app/admin/(protected)/home/actions.ts', {
    'next/cache':{revalidatePath:(...a)=>revalidated.push(a)}, 'firebase-admin/firestore':{FieldValue:{serverTimestamp:()=>123}},
    '@/lib/admin-auth':{requireAdmin:async()=>{if(!authorized)throw Error('unauthorized');}},
    '@/lib/home-layout':{HOME_SECTIONS:[]},
    '@/lib/firebase-admin':{adminDb:()=>({collection:()=>({doc:()=>ref}),runTransaction:async fn=>fn({get:async()=>({data:()=>stored}),set:(r,d,o)=>{assert.equal(r,ref);assert.equal(o.merge,true);stored={...stored,...d};writes++;}})})}
  });
  await actions.showHomeTestimonials();
  assert.equal(stored.homeHidden,'guide,faq');assert.equal(stored.homeOrder,'hero,faq,guide');
  assert.deepEqual(revalidated,[['/','layout'],['/admin/content/testimonials']]);
  await actions.showHomeTestimonials();assert.equal(stored.homeHidden,'guide,faq');
  authorized=false;await assert.rejects(actions.showHomeTestimonials(),/unauthorized/);assert.equal(writes,2);
  const proof = load('components/sections/ProofStrip.tsx',{'@/lib/content':{getAffiliations:async()=>[{name:'Current',status:'current',logo:'/a.png'},{name:'Past',status:'past'}]}});
  const org = await proof.ProofStrip();assert.match(text(org),/Currently associated with Current Previously associated with Past/);
  assert.equal(select(org,'li').length,2);assert.ok(select(org,'li').every(n=>n.props.className.includes('min-w-0')));
  const icon = ()=>null;
  const tsx = load('components/sections/Testimonials.tsx',{'react':{useState:v=>[v,()=>{}],useRef:v=>({current:v}),useEffect:()=>{}},'@/components/icons/FilledIcons':{Quote:icon,UserRound:icon,ArrowUpRight:icon}}).default;
  const onlyStudent = tsx({items:[{id:'1',name:'Student',quote:'Actual feedback',kind:'student'}]});
  assert.match(text(onlyStudent),/Actual feedback/);assert.equal(select(onlyStudent,'section')[0].props.id,'testimonials');assert.equal(tsx({items:[]}),null);
  let project = {id:'a',title:'Example project',summary:'Overview',client:'Client',challenge:'Challenge text',results:'',image:'/project.png'};
  let visible=true;
  const page = load('app/work-with-me/[id]/page.tsx',{
    'next/link':p=>element('a',p),'next/navigation':{notFound:()=>{throw Error('404');}},'@/components/icons/FilledIcons':{ArrowLeft:icon,ArrowUpRight:icon},
    '@/lib/content':{getWorkItem:async()=>project,getWork:async()=>[project]},'@/lib/pages':{getPage:async()=>({visible})},'@/lib/seo':{buildMetadata:p=>p},'@/lib/jsonld':{breadcrumb:()=>({})},'@/components/JsonLd':{JsonLd:()=>null},'../ProjectCard':{WorkProjectCard:()=>null},'../work.module.css':{__esModule:true,default:new Proxy({},{get:(_,k)=>k})},'@/lib/home-content':load('lib/home-content.ts'),'@/components/layout/PageParts':{CtaBand:p=>element('div',{children:p.title})},'@/components/ui/button':{Button:p=>element('a',p)}
  });
  const params = {params:Promise.resolve({id:'a'})};
  const detail=await page.default(params);assert.match(text(detail),/Example project/);assert.match(text(detail),/Challenge text/);assert.equal(select(detail,'img').length,1);assert.equal(select(detail,'section').length,2);assert.ok(select(detail,'a').some(a=>a.props.href==='/work-with-me#work'));
  assert.equal((await page.generateMetadata(params)).path,'/work-with-me/a');
  project={id:'a',title:'No image',summary:'Overview',client:''};const sparse=await page.default(params);assert.equal(select(sparse,'img').length,0);assert.equal(select(sparse,'aside').length,0);assert.equal(select(sparse,'section').length,1);
  visible=false;await assert.rejects(page.default(params),/404/);
  console.log('Home polish checks passed: testimonial eligibility, authenticated targeted visibility update, compact affiliations, student-only rendering, case-study content/empty states/metadata and hidden-page protection.');
}
main().catch(e=>{console.error(e);process.exitCode=1});
