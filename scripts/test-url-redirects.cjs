/* Isolated tests: no real middleware runtime or live Firebase. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'), modules=new Map();
let stored,reads=0,writes=0,authorized=true,fail=false,configured=true;
const snapshot=()=>({exists:stored!==undefined,data:()=>stored});
const doc={get:async()=>{reads++;if(fail)throw Error('private provider error');return snapshot()}};
const db={collection:n=>{assert.equal(n,'settings');return {doc:id=>{assert.equal(id,'urlRedirects');return doc}}},runTransaction:async fn=>{if(fail)throw Error('private provider error');await fn({get:async d=>{assert.equal(d,doc);return snapshot()},set:(d,v,opts)=>{assert.equal(d,doc);assert(opts.merge);stored={...stored,...v};writes++}})}};
const firebase={get firebaseConfigured(){return configured},adminDb:()=>db};
function load(file){let abs=path.resolve(root,file);if(!fs.existsSync(abs))abs+='.ts';if(modules.has(abs))return modules.get(abs).exports;const m={exports:{}};modules.set(abs,m);const result=ts.transpileModule(fs.readFileSync(abs,'utf8'),{fileName:abs,reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});assert.deepEqual(result.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error),[]);new Function('require','module','exports',result.outputText)(id=>{if(id.endsWith('/firebase-admin'))return firebase;if(id.endsWith('/admin-auth'))return {requireAdmin:async()=>{if(!authorized)throw Error('unauthorized')}};if(id==='next/cache')return {revalidatePath:p=>assert.equal(p,'/admin/seo/redirects')};if(id==='next/navigation')return {redirect:p=>{throw Error(p)}};if(id==='next/server')return {NextResponse:{next:()=>({next:true})}};if(id.startsWith('@/'))return load(id.slice(2));if(id.startsWith('.'))return load(path.relative(root,path.resolve(path.dirname(abs),id)));return require(id)},m,m.exports);return m.exports;}
function form(from,to,status='302',revision='0',enabled=true,op='save'){const fd=new FormData();for(const [k,v] of Object.entries({from,to,status,revision,operation:op}))fd.set(k,v);if(enabled)fd.set('enabled','on');return fd;}
(async()=>{
const p=load('lib/url-redirect-policy.ts'),store=load('lib/url-redirect-store.ts'),actions=load('app/admin/(protected)/seo/redirects/actions.ts'),mw=load('middleware.ts');
for(const invalid of ['https://evil.test','//evil.test','/\\evil.test','/%2f%2fevil','/a/../b','/foo?x=1','/foo#x','/admin','/ADMIN/x','/api/x','/_next/x','/faq','/cv','/services/old','/about','/','/google123.html','/robots.txt','/a\r\nb'])assert.equal(p.redirectSource(invalid),'',invalid);
for(const invalid of ['//evil.test','https://evil.test','/admin','/faq','/cv','/api/x','/unknown','/a/../b','/about?x=1'])assert.equal(p.redirectDestination(invalid),'',invalid);
assert.equal(p.redirectSource('/old-link/'),'/old-link');assert.equal(p.redirectDestination('/services/slug~abc'),'/services/slug~abc');
assert.deepEqual(await store.getRedirectRules(),[]);
authorized=false;await assert.rejects(actions.saveRedirect(form('/old','/about')),/unauthorized/);assert.equal(writes,0);authorized=true;
stored={rules:[],other:'preserve'};await assert.rejects(actions.saveRedirect(form('/old','/about')),/saved=1/);assert.equal(stored.other,'preserve');assert.equal(stored.rules[0].status,302);assert((await actions.saveRedirect(form('/old','/contact'))).error);assert.equal(writes,1);
await assert.rejects(actions.saveRedirect(form('/old','/contact','301','1')),/saved=1/);assert.equal(stored.rules[0].revision,2);
assert((await actions.saveRedirect(form('/old','/about','301','1'))).error);
await assert.rejects(actions.saveRedirect(form('/blog/older','/blog/newer')),/saved=1/);
assert((await actions.saveRedirect(form('/blog/newer','/blog/older'))).error.includes('chains'));
assert((await actions.saveRedirect(form('/blog/self','/blog/self'))).error.includes('loops'));
await assert.rejects(actions.saveRedirect(form('/disabled','/about','302','0',false)),/saved=1/);
assert.throws(()=>p.readRules([{from:'/old',to:'//evil.test',status:301,enabled:true,revision:1}]),/Invalid/);
assert.throws(()=>p.validateRules(Array.from({length:251},(_,i)=>({from:'/old-'+i,to:'/about',status:301,enabled:true,revision:1}))),/Maximum/);
const req=(pathname,method='GET')=>({method,nextUrl:{pathname,search:'?secret=drop'}});
let start=reads;process.env.URL_REDIRECTS_DISABLED='true';try{assert((await mw.middleware(req('/old'))).next);assert.equal(reads,start)}finally{delete process.env.URL_REDIRECTS_DISABLED}assert((await mw.middleware(req('/admin'))).next);assert((await mw.middleware(req('/faq'))).next);assert((await mw.middleware(req('/services/old'))).next);assert((await mw.middleware(req('/old','POST'))).next);assert.equal(reads,start);
const [r1,r2]=await Promise.all([mw.middleware(req('/old')),mw.middleware(req('/blog/older','HEAD'))]);assert.equal(r1.status,301);assert.equal(r1.headers.get('location'),'/contact');assert.equal(r1.headers.get('cache-control'),'no-store');assert.equal(r2.status,302);assert.equal(reads,start+1);
assert((await mw.middleware(req('/disabled'))).next);assert((await mw.middleware(req('/missing'))).next);assert.equal(reads,start+1);
await assert.rejects(actions.saveRedirect(form('/old','/about','301','2',false,'delete')),/saved=1/);assert(!stored.rules.some(r=>r.from==='/old'));
fail=true;assert.equal((await actions.saveRedirect(form('/new','/about'))).error,'Could not save redirect. Check Firebase and try again.');
const now=Date.now;try{Date.now=()=>now()+31_000;assert((await mw.middleware(req('/blog/older'))).next);assert.equal((await store.runtimeRedirectRules()).length,0)}finally{Date.now=now}fail=false;
configured=false;await assert.rejects(store.getRedirectRules(),/unavailable/);configured=true;
assert.equal(mw.config.runtime,'nodejs');assert(fs.readFileSync(path.join(root,'next.config.mjs'),'utf8').includes('BingSiteAuth.xml'));
console.log('PASS: admin-only transactional saves, duplicate and stale writes, loop/chain blocking, same-origin 301/302, protected paths, disabled rules, deletion, cache and fail-open.');
})().catch(e=>{console.error(e);process.exitCode=1});
