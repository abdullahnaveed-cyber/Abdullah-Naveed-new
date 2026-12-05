// Only provider-owned webhook hosts; no administrator-entered arbitrary URLs or redirects.
export function outboundConfig(env:NodeJS.ProcessEnv=process.env){
 if(env.AUTOMATION_OUTBOUND_ENABLED!=='true'||env.APP_ENV==='staging'||env.VERCEL_ENV==='preview')return null;
 try{const url=new URL(env.AUTOMATION_OUTBOUND_URL??'');if(url.protocol!=='https:'||url.username||url.password||url.port||url.search||url.hash||!/^\/[A-Za-z0-9/_-]{8,300}$/.test(url.pathname))return null;
 if(url.hostname==='hooks.zapier.com'&&!url.pathname.startsWith('/hooks/catch/'))return null;
 if(url.hostname!=='hooks.zapier.com'&&!/^hook\.[a-z0-9-]+\.make\.com$/.test(url.hostname))return null;
 return url.href;}catch{return null;}
}
export const validOutboundId=(id:unknown):id is string=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,160}$/.test(id);
