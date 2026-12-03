'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { changeRedirectRules } from '@/lib/url-redirect-store';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
export async function saveRedirect(fd: FormData): Promise<{error?:string}|void> {
  await requireAdmin();
  try { await changeRedirectRules(fd); }
  catch (err) {
    // Do not expose provider errors or credentials.
    const message = err instanceof Error ? err.message : '';
    const safe = /^(Maximum |Invalid redirect rule\.|A redirect for|Redirect chains|Enter a legacy path|This rule changed|Rule no longer|Choose a supported)/.test(message);
    return {error: safe ? message : 'Could not save redirect. Check Firebase and try again.'};
  }
  revalidatePath('/admin/seo/redirects');
  redirect('/admin/seo/redirects?saved=1');
}
