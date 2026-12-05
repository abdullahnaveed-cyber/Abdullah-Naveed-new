import {spawnSync} from 'node:child_process';
import {cpSync,existsSync,readdirSync,rmSync} from 'node:fs';
import {hostingErrors} from './hosting-policy.mjs';
const errors=hostingErrors(process.env);if(errors.length){for(const e of errors)console.error(e);process.exit(1);}
const solar=spawnSync(process.execPath,["scripts/generate-solar-icons.mjs"],{stdio:"inherit"});if(solar.error||solar.status!==0)process.exit(solar.status||1);
const scan=spawnSync(process.execPath,["scripts/check-todo.mjs"],{stdio:"inherit"});if(scan.error||scan.status!==0)process.exit(scan.status||1);
const result=spawnSync(process.execPath,['node_modules/next/dist/bin/next','build'],{stdio:'inherit',env:{...process.env,SELF_HOST_STANDALONE:'true'}});if(result.error||result.status!==0)process.exit(result.status||1);
if(!existsSync('.next/standalone/server.js'))throw Error('Standalone server not generated');
if(existsSync('public'))cpSync('public','.next/standalone/public',{recursive:true});
cpSync('.next/static','.next/standalone/.next/static',{recursive:true});
for(const name of readdirSync('.next/standalone'))if(/^\.env(?:\.|$)/.test(name))rmSync(`.next/standalone/${name}`,{force:true});
console.log('Standalone runtime built. Supply secrets through hosting environment, never publish the runtime folder as static files.');
