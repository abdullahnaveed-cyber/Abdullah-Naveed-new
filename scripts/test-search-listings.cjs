const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const store = new Map(); let auth = true, failWrite = false, seq = 0, invalidations = 0;
const tables = key => { if (!store.has(key)) store.set(key, new Map()); return store.get(key); };
const snapshot = (id, data) => ({id, exists: data !== undefined, data: () => data});
const db = {collection(key) { const rows=tables(key); return {
  get: async()=>({docs:[...rows].map(([id,data])=>snapshot(id,data))}),
  doc(id) { return {get:async()=>snapshot(id, rows.get(id)), set:async(data,opts)=>{if(failWrite)throw Error('write failed');rows.set(id,opts?.merge?{...rows.get(id),...data}:data)},create:async(data)=>{if(failWrite)throw Error('write failed');if(rows.has(id))throw Object.assign(Error('duplicate'),{code:6});rows.set(id,data)},delete:async()=>rows.delete(id)}; },
  add:async data=>{if(failWrite)throw Error('write failed');const id=`record-${++seq}`;rows.set(id,data);return {id};}
}; }};
const mods = new Map();
function load(file) {
  let abs=path.resolve(root,file);if(!fs.existsSync(abs))abs+='.ts';if(mods.has(abs))return mods.get(abs).exports;
  const m={exports:{}};mods.set(abs,m);
  const code=ts.transpileModule(fs.readFileSync(abs,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const req=id=>{
    if(id==='next/cache')return {revalidatePath(){invalidations++}};
    if(id==='next/navigation')return {redirect(url){throw Object.assign(Error('redirect'),{url})}};
    if(id==='firebase-admin/firestore')return {FieldValue:{serverTimestamp:()=>123}};
    if(id.endsWith('/admin-auth'))return {requireAdmin:async()=>{if(!auth)throw Error('Unauthorized')}};
    if(id.endsWith('/firebase-admin'))return {adminDb:()=>db,firebaseConfigured:true};
    if(id.endsWith('/settings'))return {getSettings:async()=>tables("settings").get("site")||{}};
    if(id.endsWith('/activities'))return {publicHttps:v=>/^https:\/\//.test(v)};
    if(id.endsWith('/home-content'))return {safeLink:v=>/^https:\/\//.test(v)};
    if(id.startsWith('@/'))return load(id.slice(2));
    if(id.startsWith('.'))return load(path.relative(root,path.resolve(path.dirname(abs),id)));
    return require(id);
  };
  new Function('require','module','exports',code)(req,m,m.exports);return m.exports;
}
const {saveItem}=load('app/admin/(protected)/content/actions.ts');
const {collections}=load('lib/admin-collections.ts');
function fd(key, intent='another', values={}) {
 const f=new FormData();f.set('collection',key);f.set('saveIntent',intent);
 for(const field of collections[key].fields){if(field.required){let v=field.name==='slug'?'test-slug':field.type==='date'?'2026-01-01':field.type==='select'?field.options[0]:field.type==='image'?'data:image/png;base64,YQ==':field.name==='url'?'https://example.com/cv':field.name==='group'?'current':'Test';f.set(field.name,v)}}
 for(const [k,v] of Object.entries(values))f.set(k,v);return f;
}
async function location(f) { try {const result=await saveItem(f);assert.fail(`Expected redirect, got ${JSON.stringify(result)}`);}catch(e){if(e.url)return e.url;throw e;} }

const {buildMetadata}=load('lib/seo.ts');
const {buildPageMetadata}=load('lib/page-seo.ts');
const {parseTags,validateSeoInput,recordSeoPath,seoPages}=load('lib/seo-fields.ts');
const {savePageSeo}=load('app/admin/(protected)/seo/actions.ts');
async function pageSave(f){try{const r=await savePageSeo(f);assert.fail(JSON.stringify(r));}catch(e){if(e.url)return e.url;throw e;}}
const pageForm=(key,fields)=>{const f=new FormData();f.set('page',key);for(const [k,v] of Object.entries(fields))f.set(k,v);return f;};
(async()=>{
 assert.equal(seoPages.length,12);assert.deepEqual(parseTags(' AI, ai, SEO\n  Brand   Strategy, '),['AI','SEO','Brand Strategy']);
 assert(validateSeoInput(pageForm('about',{tags:'x'.repeat(41)}),true).error);
 assert(validateSeoInput(pageForm('about',{seoDescription:'x'.repeat(301)}),true).error);
 assert.equal(recordSeoPath('courses',undefined,'','Digital Marketing'),'/training/digital-marketing');
 assert.equal(recordSeoPath('services','id','','Test'),'/services/id');
 const meta=buildMetadata({title:'Visible course',description:'Visible summary',path:'/training/digital-marketing',seo:{seoTitle:'SEO course',seoDescription:'SEO summary'}});
 assert.equal(meta.title,'SEO course | Abdullah Naveed');assert.equal(meta.description,'SEO summary');assert.equal(meta.openGraph.title,meta.title);assert.equal(meta.twitter.description,meta.description);assert(!('keywords' in meta));assert(meta.alternates.canonical.endsWith('/training/digital-marketing'));
 assert.equal(buildMetadata({title:'Fallback',seo:{seoTitle:''}}).title,'Fallback | Abdullah Naveed');
 tables('settings').set('site',{seoTitle:'Old home SEO',seoDescription:'Old description',aboutLead:'Visible home'});
 assert.equal((await buildPageMetadata('home')).title,'Old home SEO | Abdullah Naveed');
 await pageSave(pageForm('home',{seoTitle:'New home SEO',tags:'AI, AI, Digital'}));
 assert.equal(tables('settings').get('site').aboutLead,'Visible home');assert.equal(tables('settings').get('site').seoDescription,'Old description');assert.equal(tables('settings').get('site').tags,'AI, Digital');
 await pageSave(pageForm('about',{seoTitle:'Custom about SEO',seoDescription:'Custom meta',tags:'About'}));
 assert.equal((await buildPageMetadata('about')).title,'Custom about SEO | Abdullah Naveed');assert.equal((await buildPageMetadata('about')).description,'Custom meta');assert.equal((await buildPageMetadata('training')).title,'Training & Courses | Abdullah Naveed');
 await pageSave(pageForm('about',{indexChoice:'noindex'}));assert.equal((await buildPageMetadata('about')).robots.index,false);assert.equal(tables('siteSeo').get('about').seoTitle,'Custom about SEO');await pageSave(pageForm('about',{indexChoice:'index'}));assert.equal((await buildPageMetadata('about')).robots.index,true);await pageSave(pageForm('about',{seoTitle:'',seoDescription:''}));assert.equal((await buildPageMetadata('about')).title,'About | Abdullah Naveed');assert.equal(tables('siteSeo').get('about').tags,'About');
 assert.equal((await buildPageMetadata('cv')).robots.index,false);
 assert.equal((await buildPageMetadata('faq')).robots.index,false);
 assert((await savePageSeo(pageForm('about',{indexChoice:'invalid'}))).error);
 await pageSave(pageForm('home',{indexChoice:'noindex'}));assert.equal((await buildPageMetadata('home')).robots.index,false);await pageSave(pageForm('home',{indexChoice:'index'}));
 await pageSave(pageForm('cv',{indexChoice:'index'}));assert.equal((await buildPageMetadata('cv')).robots.index,false);
 assert.equal((await buildPageMetadata('blog',{pageNumber:2,path:'/blog?page=2'})).title,'Blog – Page 2 | Abdullah Naveed');
 assert((await savePageSeo(pageForm('constructor',{seoTitle:'bad'}))).error);
 const loc=await location(fd('courses','save',{title:'Visible Course',summary:'Visible summary',seoTitle:'Separate SEO title',seoDescription:'Separate description',tags:'AI, ai, Marketing'}));
 const id=loc.split('/').pop().split('?')[0];const item=tables('courses').get(id);assert.equal(item.title,'Visible Course');assert.equal(item.summary,'Visible summary');assert.equal(item.seoTitle,'Separate SEO title');assert.equal(item.tags,'AI, Marketing');
 await location(fd('courses','save',{id,title:'Changed content',summary:'Changed summary'}));assert.equal(tables('courses').get(id).seoTitle,'Separate SEO title');assert.equal(tables('courses').get(id).tags,'AI, Marketing');
 assert((await saveItem(fd('courses','save',{tags:'a'.repeat(41)}))).error);
 await location(fd('services','save',{seoTitle:'Independent SEO',tags:'Business',expertInsight:'Saved insight',serviceAnswers:'Question?\nAnswer.',serviceReferences:'https://example.com/ref'}));const service=[...tables('services').values()][0];assert.equal(service.seoTitle,'Independent SEO');assert.equal(service.expertInsight,'Saved insight');assert.equal(service.serviceAnswers,'Question?\nAnswer.');assert((await saveItem(fd('services','save',{serviceAnswers:'Question without an answer'}))).error);assert((await saveItem(fd('services','save',{serviceReferences:'javascript:alert(1)'}))).error);assert((await saveItem(fd('services','save',{serviceAnswers:'Question?\nAnswer.\n\nquestion?\nAnother.'}))).error);
 auth=false;await assert.rejects(()=>savePageSeo(pageForm('about',{seoTitle:'x'})),/Unauthorized/);auth=true;
 for(const f of ['app/training/[slug]/page.tsx','app/blog/[slug]/page.tsx','app/work-with-me/[id]/page.tsx','app/activities/[slug]/page.tsx'])assert(/seo:\s*(course|post|w|a)/.test(fs.readFileSync(path.join(root,f),'utf8')),f);
 for(const p of seoPages.filter(p=>p.key!=='home'&&p.key!=='faq'))assert(fs.readFileSync(path.join(root,'app',p.key,'page.tsx'),'utf8').includes('buildPageMetadata'),p.key);
 // FAQ became a private admin preview: its saved SEO fields must never enable indexing.
 const privateFaq=fs.readFileSync(path.join(root,'app/faq/page.tsx'),'utf8');assert(/index:\s*false/.test(privateFaq));assert(privateFaq.includes('getAdmin()'));assert(!privateFaq.includes('buildPageMetadata'));
 let count=0;function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){if(!['node_modules','.git','.next'].includes(e.name))walk(p);}else if(/\.tsx?$/.test(p)&&!p.endsWith('.d.ts')){const out=ts.transpileModule(fs.readFileSync(p,'utf8'),{reportDiagnostics:true,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});assert(!out.diagnostics.some(d=>d.category===ts.DiagnosticCategory.Error),p);count++;}}}walk(root);
 console.log(`PASS: 12 page registry entries, page + record metadata, defaults, canonical, OG/Twitter, CV noindex, tags, auth, merge preservation, page/record wiring, ${count} TS/TSX syntax checks. Mock Firestore.`);
})().catch(e=>{console.error(e);process.exitCode=1});
