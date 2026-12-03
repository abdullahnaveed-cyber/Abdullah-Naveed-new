"use server";
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { validLeadId, validateCrmForm, leadUrl } from '@/lib/lead-crm';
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
