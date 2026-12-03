'use server';
import { requireAdmin } from '@/lib/admin-auth';
import { moderateSubmission } from '@/lib/testimonial-inbox';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
export async function reviewTestimonial(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get('id') ?? ''), decision = form.get('decision');
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id) || (decision !== 'approve' && decision !== 'reject')) redirect('/admin/testimonial-submissions?error=invalid');
  let saved=false;
  try {saved=await moderateSubmission(id,decision,admin.uid);} catch {console.error('Testimonial moderation failed');}
  if (!saved) redirect('/admin/testimonial-submissions?error=review');
  revalidatePath('/', 'layout');
  redirect('/admin/testimonial-submissions?saved='+ (decision==='approve'?'approved':'rejected'));
}
