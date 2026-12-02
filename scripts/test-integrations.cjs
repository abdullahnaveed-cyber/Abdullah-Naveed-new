const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),ts=require('typescript');
const root=path.resolve(__dirname,'..'), modules=new Map(), docs=new Map();let admin=true, fail=false, lastLog=[], calls=0;
const db={collection(c){return {doc(id){return {key:c+'/'+id,get:async()=>({data:()=>docs.get(c+'/'+id)})}},add:async v=>lastLog.push(v)}},batch(){const ops=[];return {set(ref,val){ops.push([ref.key,val]);},commit:async()=>{if(fail)throw Error('write failure');for(const [k,v]of ops){const old=docs.get(k)||{};docs.set(k,{...old,...v,...(v.enabled?{enabled:{...old.enabled,...v.enabled}}:{})});}}}}};
function load(file){const abs=path.resolve(root,file.endsWith('.ts')?file:file+'.ts');if(modules.has(abs))return modules.get(abs).exports;const m={exports:{}};modules.set(abs,m);const code=ts.transpileModule(fs.readFileSync(abs,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
new Function('require','module','exports',code)(id=>{if(id==='react')return {cache:f=>f};if(id==='next/cache')return {revalidatePath(){}};if(id==='next/navigation')return {redirect:url=>{throw Object.assign(Error('redirect'),{url})}};if(id==='next/server')return {NextResponse:{json:(data,opts)=>({data,...opts})}};if(id.endsWith('/admin-auth'))return {requireAdmin:async()=>{if(!admin)throw Error('unauthorized')},getAdmin:async()=>admin?{}:null};if(id.endsWith('/firebase-admin'))return {adminDb:()=>db,firebaseConfigured:true};if(id.endsWith('/ai'))return {askClaude:async()=>{calls++;return 'OK'}};if(id.endsWith('/whatsapp-lead-alert'))return {sendWhatsAppLeadAlert:async()=>{calls++;return 'accepted'}};if(id.endsWith('/blog-agent'))return {runBlogAgent:async()=>({status:'created'})};if(id.startsWith('@/'))return load(id.slice(2));if(id.startsWith('.'))return load(path.relative(root,path.resolve(path.dirname(abs),id)));return require(id)},m,m.exports);return m.exports;}
const c=load('lib/integration-config'),a=load('app/admin/(protected)/integrations/actions'),health=load('app/api/admin/health/route');
const form=(id,vals={})=>{const f=new FormData();f.set('integration',id);for(const[k,v]of Object.entries(vals))f.set(k,v);return f};
const redirect=async(p,pattern)=>{await assert.rejects(p,e=>pattern.test(e.url||''))};
(async()=>{
 const cfg={gtmId:'GTM-ABC123',ga4Id:'G-ABCDEFGHIJ',metaPixelId:'1234567890123'};
 assert.deepEqual(c.trackingIds(cfg,c.defaults),{gtmId:cfg.gtmId,ga4Id:'',metaPixelId:cfg.metaPixelId,clarityId:''});
 assert.equal(c.trackingIds(cfg,{enabled:{gtm:false}}).ga4Id,cfg.ga4Id);assert.equal(c.trackingIds(cfg,{enabled:{meta:false}}).metaPixelId,'');
 assert.equal(c.trackingIds({...cfg,gtmId:'<script>'},c.defaults).gtmId,'');assert.equal(c.trackingIds(cfg,{enabled:{},clarityId:''},{clarity:'validId'}).clarityId,'');
 assert.equal(c.validCalendar('https://calendly.com/test'),true);assert.equal(c.validCalendar('https://calendly.com.evil.test/'),false);assert.equal(c.validCalendar('javascript:alert(1)'),false);
 assert.deepEqual(c.normalizeOptions({enabled:{chat:false,bogus:true},chatTokens:123,blogDays:7}),{enabled:{chat:false},blogDays:7});
 docs.set('settings/site',{ga4Id:'G-OLD123456',email:'keep'});
 await redirect(a.saveIntegrations(form('gtm',{identifier:'GTM-ABC123',enabled:'on'})),/saved=1/);
 assert.equal(docs.get('settings/site').email,'keep');assert.equal(docs.get('settings/site').ga4Id,'G-OLD123456');
 await redirect(a.saveIntegrations(form('meta',{identifier:'1234567890123'})),/saved=1/);assert.deepEqual(docs.get('settings/integrations').enabled,{gtm:true,meta:false});
 assert.ok((await a.saveIntegrations(form('gtm',{identifier:'<script>'}))).error);assert.ok((await a.saveIntegrations(form('unknown'))).error);
 assert.ok((await a.saveIntegrations(form('calendar',{calendarUrl:'https://evil.test/'}))).error);assert.ok((await a.saveIntegrations(form('maps',{contactMapEmbed:'https://evil.test/'}))).error);
 fail=true;assert.ok((await a.saveIntegrations(form('gtm',{identifier:'GTM-ABC999'}))).error);fail=false;assert.equal(docs.get('settings/site').gtmId,'GTM-ABC123');
 admin=false;await assert.rejects(a.saveIntegrations(form('gtm')),/unauthorized/);await assert.rejects(a.testIntegration(form('chat')),/unauthorized/);assert.equal((await health.GET()).status,401);assert.equal(calls,0);
 admin=true;assert.equal((await health.GET()).data.firestore,'verified');await redirect(a.testIntegration(form('chat')),/test=ok/);assert.equal(calls,1);assert.equal(lastLog.at(-1).result,'AI API accepted a test request');
 await redirect(a.testIntegration(form('whatsapp')),/test=ok/);assert.equal(calls,2);
 assert.ok((await a.testIntegration(form('gtm'))).error);await redirect(a.generateBlogDraft(),/run=1/);
 let n=0,errors=[];function scan(dir){for(const f of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,f.name);if(f.isDirectory())scan(p);else if(/\.tsx?$/.test(p)){n++;const r=ts.transpileModule(fs.readFileSync(p,'utf8'),{fileName:p,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});for(const d of r.diagnostics||[])if(d.category===ts.DiagnosticCategory.Error)errors.push(p+': '+ts.flattenDiagnosticMessageText(d.messageText,' '));}}}for(const d of ['app','components','lib','data'])scan(path.join(root,d));assert.deepEqual(errors,[]);console.log('Integration config, consent routing, validation, merge, provider mocks, auth tests passed; '+n+' TS/TSX syntax checks passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
