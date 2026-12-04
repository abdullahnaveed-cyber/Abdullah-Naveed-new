/* Offline integration contract tests; no Google requests or live credentials. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),crypto=require('node:crypto');
const {privateKey,publicKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048,privateKeyEncoding:{type:'pkcs8',format:'pem'},publicKeyEncoding:{type:'spki',format:'pem'}});
const site={SITE_URL:'https://example.test',NOINDEX:false};
const out=ts.transpileModule(fs.readFileSync(path.join(__dirname,'../lib/search-console.ts'),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});
const m={exports:{}};new Function('require','module','exports',out.outputText)(id=>id==='server-only'?{}:id==='@/data/site'?site:require(id),m,m.exports);
const api=m.exports;const now=new Date('2026-12-05T05:00:00Z');
Object.assign(process.env,{SEARCH_CONSOLE_ENABLED:'true',SEARCH_CONSOLE_PROPERTY:'https://example.test/',SEARCH_CONSOLE_CLIENT_EMAIL:'readonly@project.iam.gserviceaccount.com',SEARCH_CONSOLE_PRIVATE_KEY:privateKey});delete process.env.VERCEL_ENV;
const original=global.fetch;let calls=[],tokenStatus=200,reportStatus=200,malformed=false,empty=false;
global.fetch=async(url,opts)=>{
 calls.push({url,opts});assert.equal(opts.redirect,'error');assert.equal(opts.cache,'no-store');
 if(url==='https://oauth2.googleapis.com/token'){
  const [h,p,s]=opts.body.get('assertion').split('.');const claims=JSON.parse(Buffer.from(p,'base64url'));assert.equal(claims.scope,'https://www.googleapis.com/auth/webmasters.readonly');assert.equal(claims.aud,url);assert.equal(claims.exp-claims.iat,300);assert(crypto.verify('RSA-SHA256',Buffer.from(h+'.'+p),publicKey,Buffer.from(s,'base64url')));return new Response(JSON.stringify({access_token:'mock-token'}),{status:tokenStatus});
 }
 assert.equal(url,'https://www.googleapis.com/webmasters/v3/sites/https%3A%2F%2Fexample.test%2F/searchAnalytics/query');assert.equal(opts.headers.Authorization,'Bearer mock-token');const q=JSON.parse(opts.body);assert.equal(q.type,'web');assert.equal(q.dataState,'final');assert.deepEqual([q.startDate,q.endDate],['2026-11-04','2026-12-01']);assert.equal(q.rowLimit,q.dimensions.length?25:1);
 const metric={clicks:4,impressions:20,ctr:.2,position:3};return new Response(JSON.stringify(malformed?{rows:'bad'}:empty?{}:{rows:[{...metric,...(q.dimensions.length?{keys:[q.dimensions[0]==='page'?'https://example.test/about':'example query']}: {})},...(q.dimensions.length?[{clicks:-1,keys:['bad']}]:[])]}),{status:reportStatus});
};
(async()=>{
 try{
  assert.equal(api.searchConsoleConfig({...process.env,SEARCH_CONSOLE_PROPERTY:'https://other.test/'}).state,'not-configured');assert.equal(api.searchConsoleConfig(process.env,site.SITE_URL,true).state,'disabled');
  process.env.VERCEL_ENV='preview';assert.equal((await api.getSearchConsoleReport(now)).state,'disabled');assert.equal(calls.length,0);delete process.env.VERCEL_ENV;
  let r=await api.getSearchConsoleReport(now);assert.equal(r.state,'ready');assert.equal(calls.length,4);assert.equal(r.report.total.clicks,4);assert.equal(r.report.queries.length,1);assert.equal(r.report.pages[0].key,'https://example.test/about');assert(!JSON.stringify(r).includes('mock-token'));
  empty=true;r=await api.getSearchConsoleReport(now);assert.equal(r.state,'ready');assert.equal(r.report.total,null);assert.deepEqual(r.report.queries,[]);empty=false;
  malformed=true;assert.equal((await api.getSearchConsoleReport(now)).state,'unavailable');malformed=false;
  reportStatus=403;assert.equal((await api.getSearchConsoleReport(now)).state,'access-denied');reportStatus=200;tokenStatus=401;assert.equal((await api.getSearchConsoleReport(now)).state,'access-denied');
  console.log('PASS: Search Console exact canonical property, preview/noindex guard, signed read-only JWT, final 28-day reports, invalid row filtering, empty response and provider error handling.');
 }finally{global.fetch=original;}
})().catch(e=>{console.error(e);process.exitCode=1});
