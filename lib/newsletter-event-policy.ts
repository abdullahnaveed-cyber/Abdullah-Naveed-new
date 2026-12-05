import {createHmac,timingSafeEqual,createHash} from 'node:crypto';
export const eventKinds=['delivered','opened','clicked','bounced','complained','failed','suppressed'] as const;
export type EventKind=typeof eventKinds[number];
export const providerId=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
export const providerKey=(id:string)=>createHash('sha256').update(id.toLowerCase()).digest('hex');
export function analyticsSecret(env:NodeJS.ProcessEnv=process.env){
 const s=env.NEWSLETTER_EVENTS_SECRET??'';
 if(env.NEWSLETTER_EVENTS_ENABLED!=='true'||env.APP_ENV==='staging'||env.VERCEL_ENV==='preview'||!/^whsec_[A-Za-z0-9+/]{32,256}={0,2}$/.test(s))return null;
 const key=Buffer.from(s.slice(6),'base64');return key.length>=24&&key.toString('base64').replace(/=+$/,'')===s.slice(6).replace(/=+$/,'')?key:null;
}
// Standard Webhooks / Svix: authenticate the exact raw bytes, never reserialized JSON.
export function verifyNewsletterEvent(raw:Uint8Array,headers:Headers,key:Buffer,now=Date.now()){
 const id=headers.get('svix-id')??'',stamp=headers.get('svix-timestamp')??'',sig=headers.get('svix-signature')??'';
 if(!/^[A-Za-z0-9_-]{1,200}$/.test(id)||!/^\d{1,12}$/.test(stamp)||Math.abs(now/1000-Number(stamp))>300||sig.length>2048||raw.length>65536)return false;
 const expected=createHmac('sha256',key).update(`${id}.${stamp}.`).update(raw).digest();
 return sig.split(/\s+/).some(s=>{if(!/^v1,[A-Za-z0-9+/]{43}=$/.test(s))return false;const got=Buffer.from(s.slice(3),'base64');return got.length===expected.length&&timingSafeEqual(got,expected);});
}
export function parseNewsletterEvent(raw:unknown){
 if(!raw||typeof raw!=='object')return null;
 const d=raw as {type?:unknown;data?:{email_id?:unknown;tags?:{category?:unknown}}};
 const kind=eventKinds.find(k=>d.type===`email.${k}`);if(!kind||!providerId(d.data?.email_id))return null;
 return {kind,key:providerKey(d.data.email_id),tagged:d.data?.tags?.category==='website_newsletter_v12'};
}
