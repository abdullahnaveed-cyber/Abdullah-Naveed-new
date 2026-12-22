// Build-time only. Exact upstream revision and Git blob identity, no runtime CDN.
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
export const REVISION='2ae16bb229ca3e980fc6568310ffdeb2e7d5d63d';
export const BLOB='6c5dc41cc324ad8652856812c0b3ca2b582a8980';
export const STYLES=['bold-duotone','line-duotone','bold','linear','outline','broken'];
const map=JSON.parse(await readFile(resolve(ROOT,'lib/solar-icon-map.json'),'utf8'));
const extra=JSON.parse(await readFile(resolve(ROOT,'lib/solar-extra-icons.json'),'utf8'));
const bases=[...new Set([...Object.values(map),...extra])]; // Retained for compatibility; full upstream catalogue is added below.
const tags=new Set(['path','g','circle','rect','ellipse','line','polygon','polyline','defs','mask','clipPath','linearGradient','radialGradient','stop']);
const attrs=new Set('d fill fill-rule fill-opacity stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset stroke-opacity clip-rule clip-path mask opacity id x y x1 y1 x2 y2 cx cy r rx ry width height points transform maskUnits maskContentUnits clipPathUnits gradientUnits gradientTransform offset stop-color stop-opacity fx fy fr'.split(' '));
export function safeBody(body){
 if(typeof body!=='string'||body.length>40000||/[&\u0000-\u001f]/.test(body))return false;
 const pieces=body.match(/<[^<>]+>/g)??[];if(!pieces.length||pieces.join('')!==body)return false;
 const stack=[];for(const piece of pieces){const match=/^<(\/?)([A-Za-z]+)([\s\S]*?)(\/?)>$/.exec(piece);if(!match||!tags.has(match[2]))return false;
 const [,closing,tag,raw,self]=match;if(closing){if(raw||self||stack.pop()!==tag)return false;continue;}
 let rest=raw;while(rest){const a=/^\s+([A-Za-z][A-Za-z0-9-]*)="([^"<>]*)"/.exec(rest);if(!a){if(!rest.trim())break;return false;}
 if(!attrs.has(a[1])||!/^[\w\s#.,%+()\-]*$/.test(a[2])||(/url\s*\(/i.test(a[2])&&!/^url\(#[\w-]+\)$/.test(a[2]))||/javascript|https?|data:/i.test(a[2]))return false;rest=rest.slice(a[0].length);}
 if(!self)stack.push(tag);
 }return stack.length===0;
}
export function blobHash(bytes){return createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');}
export function makeAsset(icon,data){const width=icon.width??data.width??24,height=icon.height??data.height??24,left=icon.left??data.left??0,top=icon.top??data.top??0;if(![width,height,left,top].every(Number.isFinite)||width<=0||height<=0||width>1024||height>1024||!safeBody(icon.body))return null;const view=`${left} ${top} ${width} ${height}`;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}"><symbol id="icon" viewBox="${view}">${icon.body}</symbol></svg>\n`;}
export async function generate(bytes){if(blobHash(bytes)!==BLOB)throw Error('Solar upstream blob identity mismatch');const data=JSON.parse(bytes.toString('utf8'));if(data.prefix!=='solar'||data.info?.license?.spdx!=='CC-BY-4.0')throw Error('Unexpected Solar metadata');const available=new Set(JSON.parse(await readFile(resolve(ROOT,'lib/solar-manifest.json'),'utf8')));await mkdir(resolve(ROOT,'public/solar-icons'),{recursive:true});for(const name of [...new Set([...bases,...Object.keys(data.icons).map(key=>key.replace(/-(bold-duotone|line-duotone|bold|linear|outline|broken)$/, ''))])])for(const style of STYLES){const key=`${name}-${style}`,icon=data.icons[key];if(!icon)continue;const svg=makeAsset(icon,data);if(!svg)continue;await writeFile(resolve(ROOT,`public/solar-icons/${key}.svg`),svg);available.add(key);}await writeFile(resolve(ROOT,'lib/solar-manifest.json'),JSON.stringify([...available].sort(),null,2)+'\n');return available.size;}
async function fetchSource(){const raw=`https://raw.githubusercontent.com/iconify/icon-sets/${REVISION}/json/solar.json`;try{const r=await fetch(raw,{signal:AbortSignal.timeout(18000)});if(r.ok){const b=Buffer.from(await r.arrayBuffer());if(blobHash(b)===BLOB)return b;}}catch{}const r=await fetch(`https://api.github.com/repos/iconify/icon-sets/git/blobs/${BLOB}`,{headers:{Accept:'application/vnd.github.raw+json','User-Agent':'solar-icon-build'},signal:AbortSignal.timeout(18000)});if(!r.ok)throw Error(`Source download HTTP ${r.status}`);let bytes=Buffer.from(await r.arrayBuffer());if(blobHash(bytes)!==BLOB){const json=JSON.parse(bytes.toString('utf8'));if(json.encoding!=='base64'||json.sha!==BLOB||typeof json.content!=='string')throw Error('Unexpected source bytes');bytes=Buffer.from(json.content,'base64');}if(blobHash(bytes)!==BLOB)throw Error('Unexpected source identity');return bytes;}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{if(process.env.SOLAR_OFFLINE==='1'){console.log('Solar: offline mode; using bundled icons.');}else{const bytes=process.argv[2]?await readFile(process.argv[2]):await fetchSource();console.log(`Solar: ${await generate(bytes)} verified local icons.`);}}
 catch(e){console.warn('Solar source unavailable; existing local assets and Font Awesome fallback retained.',e instanceof Error?e.message:'');}
}
