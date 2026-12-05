'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {resolveAutomationTask} from '@/lib/custom-automation-store';
import {redirect} from 'next/navigation';
export async function resolveTask(form:FormData){const actor=await requireAdmin();const id=form.get('id');let ok=false;if(typeof id==='string')try{ok=await resolveAutomationTask(id,actor.uid);}catch{/* safe error */}redirect('/admin/automation/tasks?'+(ok?'saved=1':'error=1'));}
