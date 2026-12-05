import 'server-only';
import { createSign } from 'node:crypto';
import { SITE_URL, NOINDEX } from '@/data/site';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
export type SearchMetric = { clicks:number; impressions:number; ctr:number; position:number };
export type SearchRow = SearchMetric & { key:string };
export type SearchReport = { startDate:string; endDate:string; total:SearchMetric|null; queries:SearchRow[]; pages:SearchRow[] };
type Result = { state:'disabled'|'not-configured'|'access-denied'|'unavailable' } | {state:'ready';report:SearchReport};
export function searchConsoleConfig(env:NodeJS.ProcessEnv=process.env,siteUrl=SITE_URL,noindex=NOINDEX) {
  if(env.SEARCH_CONSOLE_ENABLED!=='true'||env.APP_ENV==='staging'||env.VERCEL_ENV==='preview'||noindex) return {state:'disabled' as const};
  const email=env.SEARCH_CONSOLE_CLIENT_EMAIL?.trim(), key=env.SEARCH_CONSOLE_PRIVATE_KEY?.replace(/\\n/g,'\n').trim(), property=env.SEARCH_CONSOLE_PROPERTY?.trim();
  try {
    const url=new URL(siteUrl);
    if(url.protocol!=='https:'||url.username||url.password||url.port||url.pathname!=='/'||url.search||url.hash||!url.hostname.includes('.')||!email||!/^[-a-z0-9_.]+@[-a-z0-9.]+\.iam\.gserviceaccount\.com$/i.test(email)||!key||!property||property!==url.origin+'/')return {state:'not-configured' as const};
    return {state:'configured' as const,email,key,property};
  }catch{return {state:'not-configured' as const};}
}
export function reportDates(now=new Date()) {
  // Search Console's dates use Pacific time; leave three full days for data processing.
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const part=(name:string)=>Number(parts.find(p=>p.type===name)?.value);
  const midnight=Date.UTC(part('year'),part('month')-1,part('day'));
  const day=(offset:number)=>new Date(midnight-offset*86400000).toISOString().slice(0,10);
  return {startDate:day(30),endDate:day(3)};
}
function metric(raw:unknown):SearchMetric|null {
  if(!raw||typeof raw!=='object')return null;
  const r=raw as Record<string,unknown>;
  const {clicks,impressions,ctr,position}=r;
  if(typeof clicks!=='number'||typeof impressions!=='number'||typeof ctr!=='number'||typeof position!=='number'||![clicks,impressions,ctr,position].every(Number.isFinite)||clicks<0||impressions<0||ctr<0||ctr>1||position<0)return null;
  return {clicks,impressions,ctr,position};
}
function rows(value:unknown):unknown[]{
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Malformed report');
  const r=(value as Record<string,unknown>).rows;
  if(r===undefined)return [];
  if(!Array.isArray(r))throw Error('Malformed rows');
  return r;
}
function ranked(value:unknown):SearchRow[]{
  return rows(value).slice(0,25).flatMap(raw=>{
    const m=metric(raw),keys=(raw as Record<string,unknown>|null)?.keys;
    if(!m||!Array.isArray(keys)||keys.length!==1||typeof keys[0]!=='string'||!keys[0].trim())return [];
    return [{...m,key:keys[0].slice(0,1000)}];
  });
}
function assertion(email:string,key:string,now:number){
  const encode=(value:object)=>Buffer.from(JSON.stringify(value)).toString('base64url');
  const claims=encode({iss:email,scope:SCOPE,aud:TOKEN_URL,iat:now,exp:now+300});
  const data=encode({alg:'RS256',typ:'JWT'})+'.'+claims;
  const sign=createSign('RSA-SHA256');sign.update(data);sign.end();return data+'.'+sign.sign(key).toString('base64url');
}
export async function getSearchConsoleReport(now=new Date()):Promise<Result>{
  const config=searchConsoleConfig();
  if(config.state!=='configured')return {state:config.state};
  try {
    const token=await fetch(TOKEN_URL,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:assertion(config.email,config.key,Math.floor(now.getTime()/1000))}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(6000)});
    if(!token.ok)return {state:token.status===400||token.status===401||token.status===403?'access-denied':'unavailable'};
    const tokenData:unknown=await token.json();const access=(tokenData as {access_token?:unknown}|null)?.access_token;
    if(typeof access!=='string'||!access||access.length>10000)return {state:'unavailable'};
    const dates=reportDates(now), endpoint=`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(config.property)}/searchAnalytics/query`;
    const query=(dimension?:'query'|'page')=>fetch(endpoint,{method:'POST',headers:{Authorization:`Bearer ${access}`,'Content-Type':'application/json'},body:JSON.stringify({...dates,type:'web',dataState:'final',dimensions:dimension?[dimension]:[],rowLimit:dimension?25:1}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
    const responses=await Promise.all([query(),query('query'),query('page')]);
    if(responses.some(r=>r.status===401||r.status===403))return {state:'access-denied'};
    if(responses.some(r=>!r.ok))return {state:'unavailable'};
    const [totals,queries,pages]=await Promise.all(responses.map(r=>r.json()));
    const totalRows=rows(totals),total=totalRows.length?metric(totalRows[0]):null;
    if(totalRows.length&&!total) return {state:'unavailable'};
    return {state:'ready',report:{...dates,total,queries:ranked(queries),pages:ranked(pages)}};
  }catch{return {state:'unavailable'};}
}
