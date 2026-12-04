// A bounded set of public social links. Existing profile URLs remain in Site Settings.
export const SOCIAL_IDS = ['youtube','whatsapp','facebook','instagram','linkedin','x','tiktok','github'] as const;
export type SocialId = typeof SOCIAL_IDS[number];
export const SOCIAL_LABELS: Record<SocialId,string> = {youtube:'YouTube',whatsapp:'WhatsApp',facebook:'Facebook',instagram:'Instagram',linkedin:'LinkedIn',x:'X',tiktok:'TikTok',github:'GitHub'};
export type SocialIconConfig = { enabled:boolean; order:number; url:string; asset:string };
export type SocialIconSettings = Partial<Record<SocialId,SocialIconConfig>>;
export const isSocialId = (v:unknown):v is SocialId => typeof v==='string' && SOCIAL_IDS.some(id=>id===v);
export const isExtraSocial = (id:SocialId) => id==='x'||id==='tiktok'||id==='github';
export const MAX_ICON_BYTES=64*1024;
export function socialUrl(value:unknown):string {
  if(typeof value!=='string'||value.length>500) return '';
  try { const u=new URL(value.trim()); return u.protocol==='https:'&&!u.username&&!u.password ? u.href : ''; } catch { return ''; }
}
// Do not render arbitrary SVG markup. Accept monochrome, path-only artwork and reconstruct
// a new SVG, with no script, styles, external resources, event handlers, or embedded documents.
export function cleanIconSvg(source:string):string|null {
  const raw=source.replace(/^\uFEFF/,'').trim().replace(/^<\?xml\s+version=["']1\.0["']\s*(?:encoding=["']UTF-8["']\s*)?\?>\s*/i,'');
  const root=/^<svg\b([^<>]*)>([\s\S]*)<\/svg>$/i.exec(raw);
  if(!root) return null;
  function attrs(input:string,allowed:string[]):Record<string,string>|null {
    const result:Record<string,string>=Object.create(null); let rest=input.trim();
    while(rest){const m=/^([A-Za-z][\w:-]*)\s*=\s*(?:"([^"<>]*)"|'([^'<>]*)')\s*/.exec(rest);if(!m||!allowed.includes(m[1])||Object.hasOwn(result,m[1]))return null;result[m[1]]=m[2]??m[3];rest=rest.slice(m[0].length);}
    return result;
  }
  const outer=attrs(root[1],['xmlns','viewBox','width','height','fill','fill-rule','clip-rule']);
  if(!outer|| (outer.xmlns&&outer.xmlns!=='http://www.w3.org/2000/svg'))return null;
  const box=outer.viewBox?.trim().split(/[ ,]+/).map(Number);
  if(!box||box.length!==4||box.some(n=>!Number.isFinite(n)||Math.abs(n)>100000)||box[2]<=0||box[3]<=0)return null;
  const safeRule=(v:string|undefined)=>v===undefined||v==='nonzero'||v==='evenodd';
  if(!safeRule(outer['fill-rule'])||!safeRule(outer['clip-rule']))return null;
  const safeFill=(v:string|undefined)=>v===undefined||/^(?:#[0-9a-f]{3,8}|currentColor|black|white|none)$/i.test(v);
  if(!safeFill(outer.fill))return null;
  let rest=root[2].trim();const paths:string[]=[];
  while(rest){const m=/^<path\b([^<>]*?)(?:\s*\/\s*>|>\s*<\/path>)\s*/.exec(rest);if(!m||paths.length>=32)return null;
    const a=attrs(m[1],['d','fill','fill-rule','clip-rule']);
    if(!a||!a.d||a.d.length>30000||!/^\s*[Mm][0-9EeMmZzLlHhVvCcSsQqTtAa.,+\-\s]+$/.test(a.d)||!safeFill(a.fill)||!safeRule(a['fill-rule'])||!safeRule(a['clip-rule']))return null;
    if(a.fill==='none'||(!a.fill&&outer.fill==='none'))return null;
    const rule=a['fill-rule']??outer['fill-rule']??'nonzero';
    paths.push(`<path d="${a.d.trim()}" fill-rule="${rule}"/>`);rest=rest.slice(m[0].length);
  }
  return paths.length?`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" fill="black">${paths.join('')}</svg>`:null;
}
export function iconAsset(bytes:Buffer,mime:string):string|null {
  if(!bytes.length||bytes.length>MAX_ICON_BYTES)return null;
  if(mime==='image/svg+xml') {const svg=cleanIconSvg(bytes.toString('utf8'));return svg&&Buffer.byteLength(svg)<=MAX_ICON_BYTES?`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`:null;}
  // Only raster formats with matching signatures. Rendering uses an alpha mask, not an inline document.
  if(mime==='image/png'&&bytes.length>32&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&bytes.toString('ascii',12,16)==='IHDR'){
    const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);if(w<1||h<1||w>1024||h>1024)return null;
    return `data:image/png;base64,${bytes.toString('base64')}`;
  }
  return null;
}
export function readIconAsset(value:unknown):string {
  if(typeof value!=='string'||value.length>MAX_ICON_BYTES*2)return '';
  const m=/^data:(image\/(?:svg\+xml|png));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if(!m)return '';const b=Buffer.from(m[2],'base64');if(b.toString('base64')!==m[2])return '';
  return iconAsset(b,m[1])??'';
}
export function readSocialConfig(id:SocialId,raw:unknown):SocialIconConfig {
  const v=raw&&typeof raw==='object'?raw as Record<string,unknown>:{};
  return {enabled:v.enabled!==false,order:typeof v.order==='number'&&Number.isInteger(v.order)&&v.order>=1&&v.order<=SOCIAL_IDS.length?v.order:SOCIAL_IDS.indexOf(id)+1,url:isExtraSocial(id)?socialUrl(v.url):'',asset:readIconAsset(v.asset)};
}
export function socialLinks(cfg:Partial<Record<SocialId,string>>, overrides:SocialIconSettings, context:'footer'|'contact') {
  const ids:readonly SocialId[]=context==='footer'?SOCIAL_IDS:['instagram','linkedin','facebook','youtube','x','tiktok','github'];
  return ids.map((id,index)=>{const custom=overrides[id];return {id,label:SOCIAL_LABELS[id],href:socialUrl(isExtraSocial(id)?custom?.url:cfg[id]),asset:custom?.asset??'',enabled:custom?.enabled!==false,order:custom?.order??index+1};}).filter(s=>s.enabled&&s.href).sort((a,b)=>a.order-b.order);
}
