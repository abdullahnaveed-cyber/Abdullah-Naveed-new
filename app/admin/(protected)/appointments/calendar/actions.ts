'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {validCalendarAppointmentId} from '@/lib/appointment-calendar';
import {validDate} from '@/lib/appointment-config';
import {syncCalendarEvent,calendarMeeting} from '@/lib/google-calendar';
import {redirect} from 'next/navigation';
export async function syncAppointment(form:FormData){await requireAdmin();const id=form.get('id'),date=form.get('date');if(!validCalendarAppointmentId(id)||typeof date!=='string'||!validDate(date)||form.get('confirmed')!=='on')redirect('/admin/appointments/calendar?result=blocked');let result='unavailable';try{const ref=adminDb().collection('appointments').doc(id),before=await ref.get();result=await syncCalendarEvent(id,before.data());const after=await ref.get();if(before.updateTime?.seconds!==after.updateTime?.seconds||before.updateTime?.nanoseconds!==after.updateTime?.nanoseconds)result='changed';}catch{/* display safe status */}redirect(`/admin/appointments/calendar?date=${date}&result=${result}`);}

export async function createMeeting(form:FormData){await requireAdmin();const id=form.get('id'),date=form.get('date');if(!validCalendarAppointmentId(id)||typeof date!=='string'||!validDate(date)||form.get('confirmed')!=='on')redirect('/admin/appointments/calendar?meetResult=blocked');let state='unavailable';try{const before=await adminDb().collection('appointments').doc(id).get();state=(await calendarMeeting(id,before.data(),true)).state;}catch{/* safe result */}redirect(`/admin/appointments/calendar?date=${date}&meeting=${id}&meetResult=${state}`);}
