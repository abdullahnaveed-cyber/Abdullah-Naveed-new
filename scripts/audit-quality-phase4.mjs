// Read-only HTTP checks. Does not submit forms, sign in, execute cron, or change records.
import {writeFile} from 'node:fs/promises';
const arg=process.argv[2];let origin;
try{const u=new URL(arg);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error();origin=u.origin;}catch{console.error('Usage: node scripts/audit-quality-phase4.mjs https://your-domain [--json]');process.exit(2);}
const results=[];
const add=(path,status,checks,metrics={})=>{const state=Object.values(checks).every(Boolean)?'PASS':'FAIL';results.push({path,status,state,checks,...metrics});console.log(`${state} ${path} HTTP ${status} ${Object.entries(checks).filter(([,ok])=>!ok).map(([key])=>key).join(', ')}`);};
async function read(path){const start=performance.now(),r=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000),headers:{'User-Agent':'Website-Quality-Phase4/1.0'}});const ttfbMs=Math.round(performance.now()-start);const reader=r.body?.getReader();let bytes=0;const parts=[];if(reader){try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>12_000_000){await reader.cancel();throw Error('HTML exceeds audit safety limit');}parts.push(Buffer.from(value));}}finally{reader.releaseLock();}}return {r,text:Buffer.concat(parts).toString('utf8'),ttfbMs,bytes};}
for(const path of ['/','/about','/consulting','/training','/work-with-me','/activities','/blog','/contact']){
 try{const {r,text,ttfbMs,bytes}=await read(path);if(path!=='/'&&r.status===404){console.log(`REVIEW ${path}: hidden or missing`);results.push({path,status:404,state:'REVIEW',checks:{}});continue;}const csp=r.headers.get('content-security-policy')||'';add(path,r.status,{http:r.ok,html:/text\/html/i.test(r.headers.get('content-type')||''),title:/<title\b[^>]*>\s*[^<]+<\/title>/i.test(text),main:/<main\b[^>]*>/i.test(text),nosniff:r.headers.get('x-content-type-options')==='nosniff',baselineCsp:csp.includes("base-uri 'self'")&&csp.includes("object-src 'none'")&&csp.includes("frame-ancestors 'self'")},{ttfbMs,decodedHtmlBytes:bytes,inlineImageReferences:(text.match(/data:image\/(?:jpeg|png|webp);base64,/g)||[]).length,courseImageUrlReferences:(text.match(/\/api\/course-image\//g)||[]).length});}catch(e){add(path,0,{request:false},{error:e instanceof Error?e.message:'Unavailable'});}
}
for(const path of ['/api/admin/media/__quality_missing_media__','/api/course-image/__quality_missing_course__']){
 try{const {r}=await read(path);add(path,r.status,{missing:r.status===404,noStore:/no-store/i.test(r.headers.get('cache-control')||''),nosniff:r.headers.get('x-content-type-options')==='nosniff'});}catch{add(path,0,{request:false});}
}
const failed=results.filter(x=>x.state==='FAIL').length;console.log(`${failed} failed; ${results.filter(x=>x.state==='REVIEW').length} require review. HTTP measurements are not Lighthouse or Core Web Vitals.`);
if(process.argv.includes('--json')){await writeFile('quality-phase4-audit.json',JSON.stringify({origin,measuredAt:new Date().toISOString(),results},null,2)+'\n');console.log('Saved quality-phase4-audit.json');}
process.exitCode=failed?1:0;
