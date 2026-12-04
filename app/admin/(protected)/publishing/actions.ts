'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {schedulePost,cancelPostSchedule} from '@/lib/publishing-store';
import {publishTime,validPostId} from '@/lib/publishing-policy';
import {redirect} from 'next/navigation';
export async function schedule(form:FormData){const actor=await requireAdmin(),selection=String(form.get('id')??'').split('|'),id=selection[0],expected=selection[1],due=publishTime(form.get('date'),form.get('time'));if(!validPostId(id)||!/^\d+:\d+$/.test(expected??'')||due===null||form.get('reviewed')!=='on')redirect('/admin/publishing?error=1');try{await schedulePost(id,due,actor.uid,Date.now(),expected);}catch{redirect('/admin/publishing?error=1');}redirect('/admin/publishing?saved=1');}
export async function cancel(form:FormData){const actor=await requireAdmin(),id=form.get('id');if(!validPostId(id))redirect('/admin/publishing?error=1');try{await cancelPostSchedule(id,actor.uid);}catch{redirect('/admin/publishing?error=1');}redirect('/admin/publishing?saved=1');}
