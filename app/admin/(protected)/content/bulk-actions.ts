'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { bulkHidePatch, validBulkIds } from '@/lib/content-bulk-policy';

export async function hideSelectedContent(form: FormData): Promise<void> {
  await requireAdmin();
  const collection = String(form.get('collection') ?? '');
  const patch = bulkHidePatch(collection);
  if (!patch) redirect('/admin');
  const path = `/admin/content/${collection}`;
  const ids = validBulkIds(form.getAll('selected'));
  if (!ids) redirect(`${path}?error=${encodeURIComponent('Select between 1 and 50 valid records.')}`);
  try {
    const db = adminDb();
    const refs = ids.map(id => db.collection(collection).doc(id));
    await db.runTransaction(async tx => {
      const snaps = await tx.getAll(...refs);
      if (snaps.some(s => !s.exists)) throw new Error('Record no longer exists');
      for (const ref of refs) tx.update(ref, {...patch, updatedAt:FieldValue.serverTimestamp()});
    });
  } catch {
    redirect(`${path}?error=${encodeURIComponent('No records were changed. Refresh and try again.')}`);
  }
  revalidatePath('/', 'layout');
  redirect(`${path}?saved=${encodeURIComponent(`${ids.length} records hidden or unpublished.`)}`);
}
