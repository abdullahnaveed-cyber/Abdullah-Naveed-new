'use server';
import { isVisibilityKey } from '@/lib/profit-suite';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
const route = '/admin/profit-calculator';
export async function saveProfitVisibility(form: FormData) {
  await requireAdmin();
  const value = form.get('visible');
  const mode = form.get('mode');
  if ((value !== 'true' && value !== 'false') || (mode !== null && mode !== 'master' && !isVisibilityKey(mode))) redirect(`${route}?error=1`);
  try {
    await adminDb().collection('pages').doc('profit-calculator').set(mode === null || mode === 'master' ? {slug:'profit-calculator',title:'Profit Calculator',visible:value==='true'} : {calculatorModes:{[mode]:value==='true'}}, {merge:true});
    revalidatePath('/profit-calculator');
    revalidatePath('/sitemap.xml');
    revalidatePath('/','layout');
  } catch { redirect(`${route}?error=1`); }
  redirect(`${route}?saved=1`);
}
