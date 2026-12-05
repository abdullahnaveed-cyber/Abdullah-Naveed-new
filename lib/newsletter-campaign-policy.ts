import {createHmac,timingSafeEqual} from 'node:crypto';
export function campaignConfig(env:NodeJS.ProcessEnv=process.env){
 if(env.NEWSLETTER_CAMPAIGNS_ENABLED!=='true'||env.NEWSLETTER_ENABLED!=='true'||env.APP_ENV==='staging'||env.VERCEL_ENV==='preview')return null;
 const secret=env.NEWSLETTER_CAMPAIGN_SECRET,from=env.CONTACT_FROM_EMAIL?.trim(),key=env.RESEND_API_KEY?.trim(),address=env.NEWSLETTER_SENDER_ADDRESS?.trim();
 try{const u=new URL(env.NEXT_PUBLIC_SITE_URL??'');if(u.protocol!=='https:'||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash||!u.hostname.includes('.')||!secret||!/^[a-f0-9]{64}$/i.test(secret)||!from||!key||!address||address.length>500)return null;return {secret,from,key,address,origin:u.origin};}catch{return null;}
}
export const validSubscriberId=(id:unknown):id is string=>typeof id==='string'&&/^[a-f0-9]{64}$/.test(id);
export const validCampaignId=(id:unknown):id is string=>typeof id==='string'&&/^[A-Za-z0-9]{20}$/.test(id);
export const validUnsubscribeToken=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(v);
export function unsubscribeToken(id:string,version:string,secret:string){if(!validSubscriberId(id)||!validSubscriberId(version)||!/^[a-f0-9]{64}$/i.test(secret))throw Error('Invalid token input');return id+'.'+createHmac('sha256',Buffer.from(secret,'hex')).update(`newsletter-unsubscribe:${id}:${version}`).digest('hex');}
export function checkUnsubscribeToken(token:string,version:unknown,secret:string){if(!validUnsubscribeToken(token)||!validSubscriberId(version)||!/^[a-f0-9]{64}$/i.test(secret))return false;const [id]=token.split('.');return timingSafeEqual(Buffer.from(token),Buffer.from(unsubscribeToken(id,version,secret)));}

export const audienceSegments = ['all','recent-30','established-30'] as const;
export type AudienceSegment = typeof audienceSegments[number];
export function validAudience(value:unknown):value is AudienceSegment{return audienceSegments.some(v=>v===value);}
export function audienceEligible(value:unknown,confirmedAt:unknown,cutoff:number){
 if(typeof confirmedAt!=='number'||!Number.isFinite(confirmedAt)||confirmedAt<0||confirmedAt>cutoff||!Number.isFinite(cutoff))return false;
 if(value===undefined||value==='all')return true;
 const recent=confirmedAt>=cutoff-30*86400000;return value==='recent-30'?recent:value==='established-30'?!recent:false;
}
