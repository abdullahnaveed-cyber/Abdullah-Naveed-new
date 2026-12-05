import 'server-only';
import {createHash,createSign} from 'node:crypto';
import {startsAt,validDate} from './appointment-config';
import {validCalendarAppointmentId} from './appointment-calendar';
const TOKEN='https://oauth2.googleapis.com/token';
const BASE='https://www.googleapis.com/calendar/v3';
export function calendarConfig(env:NodeJS.ProcessEnv=process.env){
 if(env.GOOGLE_CALENDAR_ENABLED!=='true'||env.APP_ENV==='staging'||env.VERCEL_ENV==='preview')return null;
 const email=env.GOOGLE_CALENDAR_CLIENT_EMAIL?.trim(),key=env.GOOGLE_CALENDAR_PRIVATE_KEY?.replace(/\\n/g,'\n').trim(),calendar=env.GOOGLE_CALENDAR_ID?.trim();
 if(!email||!/^[-a-z0-9_.]+@[-a-z0-9.]+\.iam\.gserviceaccount\.com$/i.test(email)||!key||!calendar||calendar.length>254||!/^[A-Za-z0-9_.@+-]+$/.test(calendar)||calendar==='primary')return null;
 return {email,key,calendar};
}
export function calendarEvent(id:string,raw:unknown){
 if(!validCalendarAppointmentId(id)||!raw||typeof raw!=='object')return null;const d=raw as Record<string,unknown>;
 if(d.status==='cancelled')return {kind:'cancel' as const};
 if(d.status!=='confirmed'||typeof d.date!=='string'||!validDate(d.date)||typeof d.start!=='number'||typeof d.end!=='number'||!Number.isInteger(d.start)||!Number.isInteger(d.end)||d.start<0||d.end<=d.start||d.end>1439)return null;
 return {kind:'event' as const,start:new Date(startsAt(d.date,d.start)).toISOString(),end:new Date(startsAt(d.date,d.end)).toISOString()};
}
export const eventId=(id:string,project:string)=>createHash('sha256').update(`website-appointment:${project}:${id}`).digest('hex');
async function accessToken(config:NonNullable<ReturnType<typeof calendarConfig>>){
 const now=Math.floor(Date.now()/1000),encode=(o:object)=>Buffer.from(JSON.stringify(o)).toString('base64url'),data=encode({alg:'RS256',typ:'JWT'})+'.'+encode({iss:config.email,scope:'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.freebusy',aud:TOKEN,iat:now,exp:now+300});const sign=createSign('RSA-SHA256');sign.update(data);sign.end();
 const response=await fetch(TOKEN,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:data+'.'+sign.sign(config.key).toString('base64url')}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(6000)});
 if(!response.ok)throw Error('Calendar authentication unavailable');const json:unknown=await response.json(),token=(json as {access_token?:unknown}|null)?.access_token;if(typeof token!=='string'||!token||token.length>10000)throw Error('Calendar token unavailable');return token;
}
const call=(url:string,token:string,method='GET',body?:object,etag?:string)=>fetch(url,{method,headers:{Authorization:`Bearer ${token}`,...(body?{'Content-Type':'application/json'}:{}),...(etag?{'If-Match':etag}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
export async function syncCalendarEvent(id:string,raw:unknown,project=process.env.FIREBASE_PROJECT_ID??''){
 const config=calendarConfig(),event=calendarEvent(id,raw);if(!config||!event||!project)return 'blocked';
 try{const token=await accessToken(config),eid=eventId(id,project),base=`${BASE}/calendars/${encodeURIComponent(config.calendar)}/events`,url=`${base}/${eid}`,existing=await call(url,token);let etag:string|undefined;
 if(existing.ok){const d=await existing.json();if(d?.extendedProperties?.private?.websiteAppointment!==eid||typeof d.etag!=='string')return 'conflict';etag=d.etag;}
 else if(existing.status!==404)return 'unavailable';
 if(event.kind==='cancel'){if(!etag)return 'absent';const response=await call(url+'?sendUpdates=none',token,'DELETE',undefined,etag);return response.ok||response.status===404?'removed':response.status===412?'conflict':'unavailable';}
 const body={summary:'Confirmed website consultation',start:{dateTime:event.start},end:{dateTime:event.end},visibility:'private',transparency:'opaque',extendedProperties:{private:{websiteAppointment:eid}}};
 const response=etag?await call(url+'?sendUpdates=none',token,'PATCH',body,etag):await call(base+'?sendUpdates=none',token,'POST',{id:eid,...body});return response.ok?'synced':response.status===409||response.status===412?'conflict':'unavailable';
 }catch{return 'unavailable';}
}
export async function readCalendarBusy(date:string){const config=calendarConfig();if(!config||!validDate(date))return null;try{const token=await accessToken(config),start=startsAt(date,0),response=await call(BASE+'/freeBusy',token,'POST',{timeMin:new Date(start).toISOString(),timeMax:new Date(start+86400000).toISOString(),items:[{id:config.calendar}]});if(!response.ok)return null;const data=await response.json(),calendar=data?.calendars?.[config.calendar];if(!calendar||calendar.errors?.length||!Array.isArray(calendar.busy))return null;const busy: {start:string;end:string}[]=[];for(const b of calendar.busy){if(typeof b?.start!=='string'||typeof b?.end!=='string'||!Number.isFinite(Date.parse(b.start))||!Number.isFinite(Date.parse(b.end))||Date.parse(b.end)<=Date.parse(b.start))return null;busy.push({start:b.start,end:b.end});}return busy;}catch{return null;}}

export async function inspectCalendarEvent(id:string,raw:unknown,project=process.env.FIREBASE_PROJECT_ID??''){
 const config=calendarConfig(),expected=calendarEvent(id,raw);if(!config||!expected||!project)return 'blocked';
 try{const token=await accessToken(config),eid=eventId(id,project),response=await call(`${BASE}/calendars/${encodeURIComponent(config.calendar)}/events/${eid}`,token);
 if(response.status===404||response.status===410)return expected.kind==='cancel'?'in-sync':'missing';
 if(!response.ok)return 'unavailable';const d=await response.json();
 if(d?.status==='cancelled')return expected.kind==='cancel'?'in-sync':'missing';
 if(d?.extendedProperties?.private?.websiteAppointment!==eid)return 'conflict';
 if(expected.kind==='cancel')return 'needs-removal';
 return Date.parse(d?.start?.dateTime)===Date.parse(expected.start)&&Date.parse(d?.end?.dateTime)===Date.parse(expected.end)?'in-sync':'time-mismatch';
 }catch{return 'unavailable';}
}
