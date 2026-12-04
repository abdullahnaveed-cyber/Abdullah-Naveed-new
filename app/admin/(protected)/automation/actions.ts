'use server';
import {requireAdmin} from '@/lib/admin-auth';
import {adminDb} from '@/lib/firebase-admin';
import {FieldValue} from 'firebase-admin/firestore';
import {isWorkflow,validateWorkflow} from '@/lib/automation-policy';
import {deliverTodayDigest} from '@/lib/automation-digest';
import {runWorkflow} from '@/lib/automation-store';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function saveWorkflow(form:FormData){await requireAdmin();const data=validateWorkflow(form);if(!data)redirect('/admin/automation?error=invalid');try{await adminDb().collection('automationSettings').doc(data.key).set({enabled:data.enabled,threshold:data.threshold,comparison:data.comparison,updatedAt:FieldValue.serverTimestamp()},{merge:true});}catch{redirect('/admin/automation?error=save');}revalidatePath('/admin/automation');redirect('/admin/automation?saved=1');}
export async function manualWorkflow(form:FormData){await requireAdmin();const key=form.get('workflow');if(!isWorkflow(key))redirect('/admin/automation?error=invalid');let result:string;try{result=await runWorkflow(key,'manual');}catch{redirect('/admin/automation?error=run');}revalidatePath('/admin/automation');redirect('/admin/automation?saved='+encodeURIComponent(result));}

export async function retryDigest(){await requireAdmin();let result:string;try{result=await deliverTodayDigest();}catch{result='retry';}revalidatePath('/admin/automation');redirect('/admin/automation?digest='+encodeURIComponent(result));}
