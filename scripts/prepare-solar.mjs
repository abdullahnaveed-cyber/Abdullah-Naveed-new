// Wrapper for the existing pinned Solar generator. No new runtime dependency.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const root=fileURLToPath(new URL('../',import.meta.url));
const vendor=resolve(root,'vendor/solar/solar.json');
const generator=resolve(root,'scripts/generate-solar-icons.mjs');
const REVISION='2ae16bb229ca3e980fc6568310ffdeb2e7d5d63d';
const BLOB='6c5dc41cc324ad8652856812c0b3ca2b582a8980';
const hash=b=>createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
async function verifiedVendor(){try{const b=await readFile(vendor);if(hash(b)!==BLOB)throw Error('Bundled Solar source hash mismatch. Remove or replace vendor/solar/solar.json.');return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}}
async function download(){const r=await fetch(`https://raw.githubusercontent.com/iconify/icon-sets/${REVISION}/json/solar.json`,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(`Solar source HTTP ${r.status}`);const b=Buffer.from(await r.arrayBuffer());if(hash(b)!==BLOB)throw Error('Downloaded Solar source hash mismatch');await mkdir(resolve(root,'vendor/solar'),{recursive:true});await writeFile(vendor,b);console.log('Pinned Solar source saved. Commit vendor/solar/solar.json for offline generation.');}
async function verifyAssets(){const manifest=JSON.parse(await readFile(resolve(root,'lib/solar-manifest.json'),'utf8'));if(!Array.isArray(manifest)||!manifest.length)throw Error('Empty Solar manifest');const seen=new Set();const counts={};for(const name of manifest){if(typeof name!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)||seen.has(name))throw Error('Invalid or duplicate Solar manifest name');seen.add(name);const file=resolve(root,'public/solar-icons',name+'.svg');const b=await readFile(file,'utf8');if(!/^<svg\b/.test(b)||!/<symbol\b[^>]*\bid="icon"/.test(b)||!b.includes('</svg>'))throw Error('Invalid Solar asset: '+name);const style=name.match(/-(bold-duotone|line-duotone|bold|linear|outline|broken)$/)?.[1]??'unknown';counts[style]=(counts[style]??0)+1;}console.log(`Solar asset integrity: ${seen.size} manifest entries match local SVG files.`,counts);return seen.size;}
try{
 const args=new Set(process.argv.slice(2));
 if(args.has('--vendor')){if(!await verifiedVendor())await download();else console.log('Pinned Solar vendor source verified.');}
 if(args.has('--verify-only')){await verifyAssets();}else{
  const local=await verifiedVendor();
  if(process.env.SOLAR_REQUIRE_VENDOR==='1'&&!local)throw Error('Offline Solar source required. Run npm run icons:vendor and commit vendor/solar/solar.json.');
  const result=spawnSync(process.execPath,[generator,...(local?[vendor]:[])],{stdio:'inherit',cwd:root,env:{...process.env,...(local?{SOLAR_OFFLINE:'0'}:{})}});
  if(result.error||result.status!==0)throw result.error??Error('Solar generator failed');
  await verifyAssets();
  if(local){const data=JSON.parse(await readFile(vendor,'utf8'));const {makeAsset,STYLES}=await import(new URL('./generate-solar-icons.mjs',import.meta.url));const manifest=new Set(JSON.parse(await readFile(resolve(root,'lib/solar-manifest.json'),'utf8')));let expected=0;for(const [key,icon] of Object.entries(data.icons)){if(!STYLES.some(s=>key.endsWith('-'+s))||!makeAsset(icon,data))continue;expected++;if(!manifest.has(key))throw Error('Vendor generation omitted validated icon: '+key);}if(!expected)throw Error('No validated vendor artwork');console.log(`Solar verified vendor coverage: ${expected} supported source icons.`);}
  if(!local)console.warn('Solar: offline vendor not committed; full library availability depends on network or existing assets.');
 }
}catch(e){console.error('Solar preparation failed:',e instanceof Error?e.message:String(e));process.exitCode=1;}
