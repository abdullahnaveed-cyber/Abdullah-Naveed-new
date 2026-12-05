/* Isolated authorization and rendering regression; no live database access. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..');let authorized=false,reads=0;
const notFound=()=>{throw new Error('NOT_FOUND')};
const jsx=(type,props)=>({type,props});
function load(file,mocks){const m={exports:{}};const src=fs.readFileSync(path.join(root,file),'utf8');const result=ts.transpileModule(src,{fileName:file,reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}});assert.deepEqual(result.diagnostics.filter(x=>x.category===ts.DiagnosticCategory.Error),[]);new Function('require','module','exports',result.outputText)(id=>{assert(id in mocks,`Unexpected import: ${id}`);return mocks[id]},m,m.exports);return m.exports;}
(async()=>{
const page=load('app/faq/page.tsx',{'react/jsx-runtime':{jsx,jsxs:jsx},'next/navigation':{notFound},'next/link':{default:'Link'},'@/components/faq/FaqPreview':{FaqPreview:'FaqPreview'},'@/components/icons/FilledIcons':{ArrowLeft:'ArrowLeft',BookOpen:'BookOpen',Eye:'Eye',Pencil:'Pencil'},'./faq.module.css':{default:{}},'@/lib/admin-auth':{getAdmin:async()=>authorized?{email:'admin@example.com'}:null},'@/lib/content':{getSeoFaqs:async()=>{reads++;return [{q:'Saved private question',a:'Saved private answer'}]}},'@/lib/settings':{getSettings:async()=>{reads++;return {faqHeading:'FAQs',faqSubheading:'',faqCta:''}}}});
assert.equal(page.dynamic,'force-dynamic');assert.equal(page.metadata.robots.index,false);assert.equal(page.metadata.robots.follow,false);
await assert.rejects(page.default(),/NOT_FOUND/);assert.equal(reads,0,'No private data reads before auth');
authorized=true;const output=JSON.stringify(await page.default());assert.match(output,/Saved private question/);assert.match(output,/Private admin preview/);assert.equal(reads,2);assert(!output.includes('JsonLd'));
authorized=false;await assert.rejects(page.default(),/NOT_FOUND/);assert.equal(reads,2);
const sitemap=load('app/sitemap.ts',{'@/lib/profit-suite':load('lib/profit-suite.ts',{}),'@/data/site':{NOINDEX:false,SITE_URL:'https://example.com'},'@/lib/firebase-admin':{firebaseConfigured:false},'@/lib/url-redirect-store':{getRedirectRules:async()=>[]},'@/lib/blog':{getPosts:async()=>[]},'@/lib/content':{getCourses:async()=>[],getWork:async()=>[],getServicePages:async()=>[]},'@/lib/activities':{getActivities:async()=>[]},'@/lib/page-seo':{pageNoindex:async()=>false},'@/lib/pages':{getPage:async()=>null},'@/lib/home-content':{workPath:()=>null}});const urls=await sitemap.default();assert(!urls.some(x=>x.url.endsWith('/faq')));assert(urls.some(x=>x.url.endsWith('/training')));
const home=fs.readFileSync(path.join(root,'app/page.tsx'),'utf8');assert(!home.includes('viewAllHref="/faq"'));assert(home.includes('getFaqs("home")'));
console.log('PASS: unauthenticated access rejected before data reads; authenticated preview; noindex; no public FAQ sitemap or homepage link; ordinary homepage FAQ reader retained.');
})().catch(e=>{console.error(e);process.exitCode=1});
