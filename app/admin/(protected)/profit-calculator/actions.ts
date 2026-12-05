'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
const route = '/admin/profit-calculator';
export async function saveProfitVisibility(form: FormData) {
  await requireAdmin();
  const value = form.get('visible');
  if (value !== 'true' && value !== 'false') redirect(`${route}?error=1`);
  try {
    await adminDb().collection('pages').doc('profit-calculator').set({slug:'profit-calculator',title:'Profit Calculator',visible:value==='true'}, {merge:true});
    revalidatePath('/profit-calculator');
    revalidatePath('/sitemap.xml');
    revalidatePath('/','layout');
  } catch { redirect(`${route}?error=1`); }
  redirect(`${route}?saved=1`);
}
