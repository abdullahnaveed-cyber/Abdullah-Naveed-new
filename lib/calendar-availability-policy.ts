import {startsAt} from './appointment-config';
export type BusyPeriod={start:string;end:string};
export function calendarGuardEnabled(env:NodeJS.ProcessEnv=process.env){return env.GOOGLE_CALENDAR_BUSY_GUARD==='true';}
export function calendarSlotFree(date:string,start:number,end:number,busy:BusyPeriod[]){
 const a=startsAt(date,start),b=startsAt(date,end);
 return Number.isFinite(a)&&Number.isFinite(b)&&a<b&&busy.every(period=>{const x=Date.parse(period.start),y=Date.parse(period.end);return Number.isFinite(x)&&Number.isFinite(y)&&x<y&&(b<=x||a>=y);});
}
