import {validDate,minutes,startsAt} from './appointment-config';
export const validPostId=(v:unknown):v is string=>typeof v==='string'&&/^[a-z0-9-]{1,80}$/.test(v);
export function publishTime(date:unknown,time:unknown,now=Date.now()):number|null{
 if(typeof date!=='string'||typeof time!=='string'||!validDate(date)||minutes(time)<0)return null;
 const ms=startsAt(date,minutes(time));return ms>now&&ms<=now+366*86400000?ms:null;
}
export function publishableDraft(v:unknown):boolean{
 if(!v||typeof v!=='object')return false;
 const d=v as Record<string,unknown>;
 return d.published===false&&['title','description','content','date','category'].every(k=>typeof d[k]==='string'&&String(d[k]).trim().length>0);
}
