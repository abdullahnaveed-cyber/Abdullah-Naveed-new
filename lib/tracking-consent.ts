export const CONSENT_KEY='site-cookie-preferences-v2';
export type Preferences={analytics:boolean;marketing:boolean};
export function readPreferences():Preferences|null {
 try {const raw=localStorage.getItem(CONSENT_KEY);if(!raw)return null;const p=JSON.parse(raw);return typeof p?.analytics==='boolean'&&typeof p?.marketing==='boolean'?{analytics:p.analytics,marketing:p.marketing}:null;}catch{return null;}
}
