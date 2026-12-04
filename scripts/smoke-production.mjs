// Read-only smoke test. Run against your deployed staging or production origin.
// No login, cookies, form submissions, cron execution, or writes.
const input=process.argv[2];
const preview=process.argv.includes('--preview');
if(!input){console.error('Usage: npm run smoke:production -- https://your-domain');process.exit(2);}
let origin;
try{const u=new URL(input);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error();origin=u.origin;}catch{console.error('Provide an HTTPS origin only.');process.exit(2);}
const checks=[
 ['Home','/',r=>r.ok && /text\/html/i.test(r.headers.get('content-type')||'')],
 ['Robots','/robots.txt',r=>r.ok],['Sitemap','/sitemap.xml',r=>r.ok],['LLMs','/llms.txt',r=>preview?r.status===404:r.ok],
 ['Admin access','/admin',r=>[301,302,303,307,308].includes(r.status)&& new URL(r.headers.get('location')||'/',origin).pathname==='/admin/login'],
 ['Private health','/api/admin/health',r=>r.status===401],
 ['Private backup','/api/admin/content-backup?collection=posts',r=>r.status===401],
 ['Missing page','/__release_smoke_missing_page_08__',r=>r.status===404],
];
let failed=0;
for(const [name,path,accept] of checks){try{const r=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'Website-Release-Smoke/1.0'}});const ok=accept(r)&&r.headers.get('x-content-type-options')==='nosniff';console.log(`${ok?'PASS':'FAIL'} ${name}: HTTP ${r.status}`);if(!ok)failed++;await r.body?.cancel();}catch(e){console.log(`FAIL ${name}: request unavailable`);failed++;}}
console.log(`${checks.length-failed}/${checks.length} passed. This does not verify authenticated functionality, forms, provider delivery or browser rendering.`);process.exitCode=failed?1:0;
