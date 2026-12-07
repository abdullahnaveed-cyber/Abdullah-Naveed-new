export type PublicEntity = { alternateName: string; profiles: string[]; areas: string[] };
const clean = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0,max) : '';
const lines = (v: unknown) => Array.isArray(v) ? v : typeof v === 'string' ? v.split(/\r?\n/) : [];
function officialUrl(v: unknown) {
  if (typeof v !== 'string' || v.length > 500) return '';
  try { const u = new URL(v.trim()); return u.protocol === 'https:' && !u.username && !u.password && u.hostname.includes('.') && !u.port ? u.href : ''; } catch { return ''; }
}
export function readPublicEntity(value: Record<string,unknown> = {}): PublicEntity {
  return {alternateName:clean(value.alternateName,120), profiles:[...new Set(lines(value.profiles).slice(0,20).map(officialUrl).filter(Boolean))], areas:[...new Set(lines(value.areas).slice(0,30).map(x=>clean(x,120)).filter(Boolean))]};
}
export function parsePublicEntity(fd: FormData): PublicEntity {
  const alternateName=fd.get('alternateName'), profiles=fd.get('profiles'), areas=fd.get('areas');
  if(typeof alternateName!=='string'||typeof profiles!=='string'||typeof areas!=='string'||alternateName.length>120||profiles.length>10020||areas.length>3630) throw Error('Invalid entity fields.');
  const p=lines(profiles).map(x=>String(x).trim()).filter(Boolean), a=lines(areas).map(x=>String(x).trim()).filter(Boolean);
  if(p.length>20||p.some(x=>!officialUrl(x))||a.length>30||a.some(x=>x.length>120)) throw Error('Use up to 20 valid HTTPS profile URLs and 30 service areas (120 characters each).');
  return readPublicEntity({alternateName,profiles:p,areas:a});
}
export const INDEXNOW_LIMIT=100;
export function indexNowConfig(siteUrl: string, key: string | undefined, noindex: boolean) {
  if(noindex || !key || !/^[a-zA-Z0-9-]{8,128}$/.test(key)) return null;
  try { const u=new URL(siteUrl); if(u.protocol!=='https:'||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash||!u.hostname.includes('.')||u.hostname==='localhost')return null;
    return {origin:u.origin, host:u.host,key,keyLocation:`${u.origin}/${key}.txt`}; } catch {return null;}
}
export function selectIndexNowUrls(raw: unknown, origin: string, sitemapUrls: string[], redirectSources: string[]) {
  if(typeof raw!=='string'||raw.length>30000)throw Error('Enter up to 100 public URLs.');
  const rows=raw.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(!rows.length||rows.length>INDEXNOW_LIMIT)throw Error('Enter 1–100 changed URLs, one per line.');
  const allow=new Set(sitemapUrls.map(url=>new URL(url).href)), redirects=new Set(redirectSources), selected=new Set<string>();
  for(const row of rows){
    let u:URL; try { if(!row.startsWith('/')&&!row.startsWith('https://'))throw Error();u=new URL(row,origin); }catch{throw Error('Use a valid canonical URL or absolute path.');}
    if(u.origin!==origin||u.search||u.hash||u.username||u.password||row.startsWith('//')||row.includes('\\')||/^\/(?:admin|api|faq|cv|_next|_vercel)(?:\/|$)/i.test(u.pathname)||redirects.has(u.pathname)||!allow.has(u.href))throw Error('Every URL must be a current indexable sitemap URL, not a private, external or redirected path.');
    selected.add(u.href);
  }
  return [...selected];
}
export function indexNowResult(status:number) {
  switch(status){case 200:return {ok:true,message:'IndexNow accepted the notification (200). Indexing is not guaranteed.'};case 202:return {ok:true,message:'Notification received (202); key validation is pending. Indexing is not guaranteed.'};case 400:return {ok:false,message:'IndexNow rejected the request (400). Check URL format.'};case 403:return {ok:false,message:'IndexNow could not validate the public key (403). Check the root key file.'};case 422:return {ok:false,message:'IndexNow rejected the host or key format (422). Check the canonical domain.'};case 429:return {ok:false,message:'IndexNow rate limit reached (429). Try again later.'};default:return {ok:false,message:`IndexNow did not confirm acceptance (${status}). Try again later.`};}
}

// Plain single-line Markdown labels, not arbitrary stored Markdown or HTML.
export function discoveryText(v:unknown):string{
 return typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().replace(/[\\`*_[\]<>]/g,'\\$&'):'';
}
export function uniqueServices<T extends {id?:string;title:string;text?:string}>(rows:T[]):T[]{
 const seen=new Set<string>();return rows.filter(row=>{const key=row.id?'id:'+row.id:'title:'+row.title.trim().toLowerCase().replace(/\s+/g,' ');if(seen.has(key)||!row.title.trim())return false;seen.add(key);return true;});
}
