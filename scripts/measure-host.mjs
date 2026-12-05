import {httpsOrigin} from './hosting-policy.mjs';
const origin=httpsOrigin(process.argv[2]);if(!origin){console.error('Usage: npm run measure:host -- https://your-domain');process.exit(2);}
const paths=['/','/about','/consulting','/training','/activities','/work-with-me','/blog','/contact'];
let failed=0;
for(const path of paths){const times=[],bytes=[];let ok=true;for(let i=0;i<3;i++){try{const t=performance.now(),r=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000)});if(!r.ok){await r.body?.cancel();throw Error();}times.push(Math.round(performance.now()-t));bytes.push((await r.arrayBuffer()).byteLength);}catch{ok=false;break;}}if(!ok){failed++;console.log(`${path}: unavailable or redirected (check visibility)`);continue;}times.sort((a,b)=>a-b);console.log(`${path}: median response headers ${times[1]} ms; max decoded HTML ${Math.max(...bytes)} bytes; n=3`);}
console.log('Synthetic sequential requests, not Core Web Vitals. Compare against the same host, content and network before tuning.');process.exitCode=failed?1:0;
