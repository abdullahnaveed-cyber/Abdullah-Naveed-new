'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { validDate, validSchedule, type Schedule, type AppointmentStatus } from '@/lib/appointment-config';
import { BookingError, updateAppointment } from '@/lib/appointments';
export async function saveSchedule(fd:FormData){await requireAdmin();const str=(key:string)=>String(fd.get(key)??'');const s:Schedule={enabled:fd.get('enabled')==='on',days:[...new Set(fd.getAll('days').map(Number))],start:str('start'),end:str('end'),duration:Number(str('duration')),horizon:Number(str('horizon')),blocked:[...new Set(str('blocked').split(/[\n,]+/).map(x=>x.trim()).filter(Boolean))]};if(!validSchedule(s))return {error:'Choose working days, valid hours, duration and valid blocked dates (YYYY-MM-DD).'};try{await adminDb().collection('settings').doc('appointments').set(s);}catch{return {error:'Could not save availability. Please try again.'};}revalidatePath('/contact');revalidatePath('/admin/appointments');redirect('/admin/appointments?saved=1');}
export async function changeAppointment(fd:FormData){await requireAdmin();const id=String(fd.get('id')??''),status=String(fd.get('status')??'') as AppointmentStatus,date=String(fd.get('date')??'');if(!/^[A-Za-z0-9]{20}$/.test(id)||!['confirmed','cancelled','completed'].includes(status))return {error:'Invalid appointment action.'};try{await updateAppointment(id,status);}catch(e){return {error:e instanceof BookingError?e.message:'Could not update appointment. Please try again.'};}revalidatePath('/admin/appointments');redirect(`/admin/appointments?${validDate(date)?`date=${date}&`:''}updated=1`);}
