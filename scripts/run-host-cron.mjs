import {cronTarget} from './hosting-policy.mjs';
const [name,...rest]=process.argv.slice(2),target=cronTarget(name,process.env);
if(rest.length||!target){console.error('Cron disabled or invalid configuration. Set explicit production opt-in and one allowlisted job name.');process.exit(2);}
try{const response=await fetch(target,{headers:{Authorization:`Bearer ${process.env.CRON_SECRET}`},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(name==='blog'?310000:65000)});await response.body?.cancel();console.log(`${name}: HTTP ${response.status}`);if(!response.ok)process.exitCode=1;}catch{console.error(`${name}: request failed; review server logs before retrying.`);process.exitCode=1;}
