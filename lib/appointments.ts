import { createHash } from 'node:crypto';
import { adminDb, firebaseConfigured } from './firebase-admin';
import { defaultSchedule, normalizeSchedule, slotsFor, startsAt, canChangeStatus, type AppointmentStatus, type Reservation, type Schedule } from './appointment-config';
export type AppointmentInput={date:string;start:number;name:string;email:string;phone:string;message:string};
export type Appointment=AppointmentInput & {id:string;end:number;status:AppointmentStatus;createdAt:number;updatedAt:number};
export class BookingError extends Error {constructor(message:string,public status=409){super(message);}}
const scheduleRef=()=>adminDb().collection('settings').doc('appointments');
export async function getAppointmentSchedule():Promise<Schedule>{if(!firebaseConfigured)return defaultSchedule;return normalizeSchedule((await scheduleRef().get()).data());}
export async function getPublicAppointmentSchedule(){try{return await getAppointmentSchedule();}catch{return null;}}
function reservations(raw:unknown):Reservation[]{return Array.isArray(raw)?raw as Reservation[]:[];}
export async function availability(date:string,now=Date.now()){
 const db=adminDb();const [settings,page,day]=await Promise.all([scheduleRef().get(),db.collection('pages').doc('contact').get(),db.collection('appointmentDays').doc(date).get()]);const schedule=normalizeSchedule(settings.data());if(page.data()?.visible===false||!schedule.enabled)throw new BookingError('Online booking is unavailable.',503);return {duration:schedule.duration,slots:slotsFor(schedule,date,reservations(day.data()?.reserved),now)};
}
export async function createAppointment(input:AppointmentInput,now=Date.now()){
 const db=adminDb();const ref=db.collection('appointments').doc();const dayRef=db.collection('appointmentDays').doc(input.date);const hash=createHash('sha256').update(input.email.trim().toLowerCase()).digest('hex');
 return db.runTransaction(async tx=>{const settings=await tx.get(scheduleRef());const page=await tx.get(db.collection('pages').doc('contact'));const day=await tx.get(dayRef);const schedule=normalizeSchedule(settings.data());if(!schedule.enabled||page.data()?.visible===false)throw new BookingError('Online booking is unavailable.',503);const reserved=reservations(day.data()?.reserved);if(reserved.some(r=>r.emailHash===hash))throw new BookingError('You already have an active request for this date. Please contact us to change it.');if(!slotsFor(schedule,input.date,reserved,now).includes(input.start))throw new BookingError('This time is no longer available. Please select another slot.');const end=input.start+schedule.duration;const appointment:Appointment={...input,id:ref.id,end,status:'pending',createdAt:now,updatedAt:now};tx.set(ref,appointment);tx.set(dayRef,{reserved:[...reserved,{id:ref.id,start:input.start,end,emailHash:hash}]});return appointment;});
}
export async function updateAppointment(id:string,status:AppointmentStatus,now=Date.now()){
 const db=adminDb();const ref=db.collection('appointments').doc(id);
 await db.runTransaction(async tx=>{const doc=await tx.get(ref);if(!doc.exists)throw new BookingError('Appointment not found.',404);const a=doc.data() as Appointment;if(!canChangeStatus(a.status,status,startsAt(a.date,a.start),startsAt(a.date,a.end),now))throw new BookingError('This status change is no longer available.');const dayRef=db.collection('appointmentDays').doc(a.date);const day=await tx.get(dayRef);if(status==='cancelled')tx.set(dayRef,{reserved:reservations(day.data()?.reserved).filter(r=>r.id!==id)});tx.update(ref,{status,updatedAt:now});});
}
