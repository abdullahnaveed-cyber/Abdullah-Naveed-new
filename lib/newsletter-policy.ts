export const NEWSLETTER_CONSENT = 'newsletter-v1';
export function newsletterEmail(value:unknown):string|null {
 if(typeof value!=='string')return null;
 const email=value.trim().toLowerCase();
 return email.length<=120 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email)?email:null;
}
export const validNewsletterCode=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
type NewsletterInput={action:'subscribe';email:string}|{action:'confirm'|'unsubscribe';email:string;code:string};
export function newsletterInput(value:unknown):NewsletterInput|null{
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const v=value as Record<string,unknown>,email=newsletterEmail(v.email);
 if(!email)return null;
 if(v.action==='subscribe'&&v.consent===true)return {action:'subscribe' as const,email};
 if((v.action==='confirm'||v.action==='unsubscribe')&&validNewsletterCode(v.code))return {action:v.action,email,code:v.code};
 return null;
}
