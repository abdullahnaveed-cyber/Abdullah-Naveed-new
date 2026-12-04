"use server";
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { validLeadId, validateCrmForm, leadUrl } from '@/lib/lead-crm';
import { validateActivityForm } from '@/lib/lead-activity-policy';
import { appendLeadActivity, clearLeadActivity } from '@/lib/lead-activity-store';
import { writeLeadCrm } from '@/lib/lead-crm-store';

export async function saveLeadCrm(fd: FormData) {
  await requireAdmin();
  const parsed = validateCrmForm(fd);
  const rawId = fd.get('id'), id = validLeadId(rawId) ? rawId : undefined;
  if (!parsed) redirect(leadUrl({id,result:'invalid'}));
  let result: string;
  try { result = await writeLeadCrm(parsed); }
  catch { result = 'error'; }
  revalidatePath('/admin/leads');
  revalidatePath('/admin');
  redirect(leadUrl({id,result}));
}
export async function deleteLead(fd: FormData) {
  await requireAdmin();
  const id = fd.get('id');
  if (!validLeadId(id)) redirect(leadUrl({result:'invalid'}));
  try { await adminDb().collection('leads').doc(id).delete(); }
  catch { redirect(leadUrl({id,result:'error'})); }
  revalidatePath('/admin/leads');
  revalidatePath('/admin');
  redirect(leadUrl({result:'deleted'}));
}

export async function logLeadActivity(fd:FormData){
 const admin=await requireAdmin(),parsed=validateActivityForm(fd),rawId=fd.get('id'),id=validLeadId(rawId)?rawId:undefined;
 if(!parsed)redirect(leadUrl({id,result:'invalid'}));
 let result:string;try{result=await appendLeadActivity(parsed,admin.uid);}catch{result='error';}
 revalidatePath('/admin/leads');redirect(leadUrl({id,result}));
}
export async function resetLeadActivity(fd:FormData){
 await requireAdmin();const id=fd.get('id'),revision=fd.get('revision');
 if(!validLeadId(id)||typeof revision!=='string'||revision.length>80)redirect(leadUrl({result:'invalid'}));
 let result:string;try{result=await clearLeadActivity(id,revision);}catch{result='error';}
 revalidatePath('/admin/leads');redirect(leadUrl({id,result}));
}
