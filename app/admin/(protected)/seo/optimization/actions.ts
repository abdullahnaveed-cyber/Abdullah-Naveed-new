'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { parseCrawlerForm } from '@/lib/crawler-policy';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
export async function saveCrawlerPolicy(fd: FormData): Promise<{error?:string}|void> {
  await requireAdmin();
  try { await adminDb().collection('settings').doc('crawlerPolicy').set(parseCrawlerForm(fd), {merge:true}); }
  catch { return {error:'Could not save crawler settings. Please try again.'}; }
  revalidatePath('/robots.txt');
  redirect('/admin/seo/optimization?saved=1');
}
