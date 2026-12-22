// Appointment times are expressed in Pakistan local time (UTC+05:00).
export const WEEKDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
export type Schedule = { enabled:boolean; days:number[]; start:string; end:string; duration:number; horizon:number; blocked:string[]; bufferMinutes?:number; maxPerDay?:number };
// Default ON Mon-Sat so booking works out of the box; Abdullah must confirm
// his real hours in Admin > Appointments and adjust/disable there.
export const defaultSchedule: Schedule = {enabled:true, days:[1,2,3,4,5,6],start:'10:00',end:'17:00',duration:30,horizon:14,blocked:[],bufferMinutes:0,maxPerDay:0};
export const NOTICE_MINUTES=120;
export function validDate(s:string) { if(!/^20\d{2}-\d{2}-\d{2}$/.test(s))return false; const d=new Date(s+'T00:00:00Z'); return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s; }
export function minutes(s:string) { if(typeof s!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s))return -1; const [h,m]=s.split(':').map(Number);return h*60+m; }
export function timeLabel(m:number){return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;}
export function dateAt(now=Date.now(),offset=0){return new Date(now+5*3600000+offset*86400000).toISOString().slice(0,10);}
export function startsAt(date:string,m:number){return Date.parse(date+'T00:00:00+05:00')+m*60000;}
export function validSchedule(v:Schedule){return typeof v.enabled==='boolean'&&Array.isArray(v.days)&&v.days.length>0&&v.days.every(d=>Number.isInteger(d)&&d>=0&&d<=6)&&[15,30,45,60].includes(v.duration)&&[14,30,60].includes(v.horizon)&&minutes(v.start)>=0&&minutes(v.end)-minutes(v.start)>=v.duration&&Array.isArray(v.blocked)&&v.blocked.length<=100&&v.blocked.every(d=>typeof d==='string'&&validDate(d));}
export function normalizeSchedule(raw:unknown):Schedule {if(!raw||typeof raw!=='object')return defaultSchedule;const v=raw as Schedule;return validSchedule(v)?{enabled:v.enabled,days:[...new Set(v.days)],start:v.start,end:v.end,duration:v.duration,horizon:v.horizon,blocked:[...new Set(v.blocked)],bufferMinutes:[0,5,10,15,30].includes(v.bufferMinutes??0)?v.bufferMinutes:0,maxPerDay:Number.isInteger(v.maxPerDay)&&(v.maxPerDay??0)>=0&&(v.maxPerDay??0)<=50?v.maxPerDay:0}:defaultSchedule;}
export type Reservation={id:string;start:number;end:number;emailHash:string};
export function slotsFor(s:Schedule,date:string,reserved:Reservation[],now=Date.now()){
 if(!s.enabled||!validDate(date)||date<dateAt(now)||date>dateAt(now,s.horizon)||s.blocked.includes(date)||!s.days.includes(new Date(date+'T00:00:00Z').getUTCDay()))return [];
 if(s.maxPerDay&&reserved.length>=s.maxPerDay)return [];
 const slots:number[]=[];for(let start=minutes(s.start);start+s.duration<=minutes(s.end);start+=s.duration+(s.bufferMinutes??0)){if(startsAt(date,start)<now+NOTICE_MINUTES*60000)continue;if(reserved.some(r=>start<r.end&&start+s.duration>r.start))continue;slots.push(start);}return slots;
}
export type AppointmentStatus='pending'|'confirmed'|'cancelled'|'completed';
export function canChangeStatus(from:AppointmentStatus,to:AppointmentStatus,startMs:number,endMs:number,now=Date.now()) {return (from==='pending'&&to==='confirmed'&&startMs>now)||((from==='pending'||from==='confirmed')&&to==='cancelled')||(from==='confirmed'&&to==='completed'&&endMs<=now);}
