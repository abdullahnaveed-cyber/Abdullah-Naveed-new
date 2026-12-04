import {validDate,startsAt} from './appointment-config';
export const validCalendarAppointmentId=(value:unknown):value is string=>typeof value==='string'&&/^[A-Za-z0-9]{20}$/.test(value);
const icalDate=(ms:number)=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
export function appointmentCalendar(id:string,value:unknown,now=Date.now()):string|null{
 if(!validCalendarAppointmentId(id)||!value||typeof value!=='object'||!Number.isFinite(now))return null;
 const {status,date,start,end,updatedAt}=value as Record<string,unknown>;
 if(status!=='confirmed'||typeof date!=='string'||!validDate(date)||typeof start!=='number'||typeof end!=='number'||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>1439||end<=start)return null;
 const stamp=typeof updatedAt==='number'&&Number.isFinite(updatedAt)&&updatedAt>=0&&updatedAt<=now?updatedAt:now;
 // Fixed ASCII content: no customer names, phone numbers, meeting notes or invitations.
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Website Admin//Appointment Export//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:${id}@website-appointments`, `DTSTAMP:${icalDate(stamp)}`,`DTSTART:${icalDate(startsAt(date,start))}`,`DTEND:${icalDate(startsAt(date,end))}`,'SUMMARY:Confirmed website consultation','STATUS:CONFIRMED','CLASS:PRIVATE','TRANSP:OPAQUE','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
