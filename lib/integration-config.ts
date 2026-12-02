// Shared validation; no credentials or server dependencies.
export const integrationIds = ["gtm", "ga4", "meta", "clarity", "google", "domain", "chat", "blog", "email", "whatsapp", "calendar", "maps", "firebase", "vercel"] as const;
export type IntegrationId = typeof integrationIds[number];
export const isIntegrationId = (v: string): v is IntegrationId => (integrationIds as readonly string[]).includes(v);
export const publicFields = {gtm:"gtmId",ga4:"ga4Id",meta:"metaPixelId",google:"googleVerification",domain:"metaVerification"} as const;
export const idPatterns = {gtm:/^GTM-[A-Z0-9]{4,20}$/,ga4:/^G-[A-Z0-9]{6,20}$/,meta:/^\d{8,20}$/,clarity:/^[a-zA-Z0-9]{3,40}$/,google:/^[A-Za-z0-9_-]{8,120}$/,domain:/^[A-Za-z0-9_-]{8,120}$/};
export type IntegrationOptions = { enabled: Partial<Record<IntegrationId,boolean>>; clarityId?: string; calendarUrl?: string; chatModel?: string; chatName?: string; chatWelcome?: string; chatInstructions?: string; chatTokens?: number; blogModel?: string; blogTopics?: string; blogTone?: string; blogDays?: number };
export const defaults: IntegrationOptions = {enabled:{}};
export function enabled(options: IntegrationOptions, id: IntegrationId) {return options.enabled[id] !== false;}
export function validCalendar(value: string) {try {const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['calendly.com','cal.com','calendar.google.com','outlook.office365.com','outlook.office.com','book.ms'].includes(u.hostname);}catch{return false;}}
export function validModel(value:string) {return !value || /^[a-zA-Z0-9._:-]{1,100}$/.test(value);}
export function normalizeOptions(raw: Record<string, unknown>): IntegrationOptions {
 const opts: IntegrationOptions={enabled:{}};
 const flags=raw.enabled as Record<string,unknown>|undefined;
 for(const id of integrationIds) if(typeof flags?.[id]==='boolean') opts.enabled[id]=flags[id] as boolean;
 for(const k of ['clarityId','calendarUrl','chatModel','chatName','chatWelcome','chatInstructions','blogModel','blogTopics','blogTone'] as const) if(typeof raw[k]==='string') opts[k]=raw[k] as string;
 if(typeof raw.chatTokens==='number'&&[300,500,800,1000].includes(raw.chatTokens)) opts.chatTokens=raw.chatTokens;
 if(typeof raw.blogDays==='number'&&[1,2,3,7].includes(raw.blogDays)) opts.blogDays=raw.blogDays;
 return opts;
}
export function trackingIds(cfg: {gtmId:string;ga4Id:string;metaPixelId:string}, opts:IntegrationOptions, fallback:{ga4?:string;clarity?:string}={}) {
 const gtmId=enabled(opts,'gtm')&&idPatterns.gtm.test(cfg.gtmId)?cfg.gtmId:'';
 const ga=cfg.ga4Id||fallback.ga4||'', cl=opts.clarityId??fallback.clarity??'';
 return {gtmId,ga4Id:!gtmId&&enabled(opts,'ga4')&&idPatterns.ga4.test(ga)?ga:'',metaPixelId:enabled(opts,'meta')&&idPatterns.meta.test(cfg.metaPixelId)?cfg.metaPixelId:'',clarityId:enabled(opts,'clarity')&&idPatterns.clarity.test(cl)?cl:''};
}
