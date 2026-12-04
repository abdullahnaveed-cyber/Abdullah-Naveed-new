'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { recordTestimonialVerification } from '@/lib/testimonial-verification';
import { editPendingSubmission, moderateSubmission } from '@/lib/testimonial-review';

import {sendTestimonialReviewMail} from '@/lib/testimonial-notifications';
import { applyTestimonialPrivacy } from '@/lib/testimonial-privacy-management';

const INBOX = '/admin/testimonial-submissions';
const ID = /^[A-Za-z0-9_-]{1,80}$/;

export async function saveTestimonialEdits(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = formData.get('id');
  if (typeof id !== 'string' || !ID.test(id)) redirect(`${INBOX}?error=invalid`);
  let saved = false;
  try {
    saved = await editPendingSubmission(id, {
      name: formData.get('name'),
      role: formData.get('role'),
      audience: formData.get('audience'),
      quote: formData.get('quote'),
      removePhoto: formData.get('removePhoto') === 'on',
    }, admin.uid);
  } catch (error) {
    console.error('Testimonial edit failed', error);
  }
  if (!saved) redirect(`${INBOX}?error=edit`);
  // redirect throws in Next.js, so keep it outside the try/catch.
  redirect(`${INBOX}?saved=edited`);
}

export async function reviewTestimonial(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = formData.get('id');
  const decision = formData.get('decision');
  if (typeof id !== 'string' || !ID.test(id) || (decision !== 'approve' && decision !== 'reject')) {
    redirect(`${INBOX}?error=invalid`);
  }
  let saved = false;
  try {
    saved = await moderateSubmission(id, decision, admin.uid, formData.get("videoReviewed") === "on");
  } catch (error) {
    console.error('Testimonial review failed', error);
  }
  if (!saved) redirect(`${INBOX}?error=review`);
  revalidatePath('/', 'layout');
  redirect(`${INBOX}?saved=${decision === 'approve' ? 'approved' : 'rejected'}`);
}

export async function manageTestimonialPrivacy(form:FormData){
 const admin=await requireAdmin(),id=form.get('id'),kind=form.get('kind');
 if(typeof id!=='string'||!ID.test(id)||(kind!=='remove-photo'&&kind!=='withdraw'))redirect(`${INBOX}?error=invalid`);
 try{await applyTestimonialPrivacy(id,kind,admin.uid);}catch{redirect(`${INBOX}?error=privacy`);}
 revalidatePath('/','layout');redirect(`${INBOX}?status=${kind==='withdraw'?'withdrawn':(form.get('status')==='approved'?'approved':form.get('status')==='rejected'?'rejected':form.get('status')==='withdrawn'?'withdrawn':'pending')}&saved=${kind}`);
}

export async function sendReviewEmail(form:FormData){
 const admin=await requireAdmin(),id=form.get('id'),status=form.get('status');
 if(typeof id!=='string'||!ID.test(id)||(status!=='approved'&&status!=='rejected')||form.get('verified')!=='on')redirect(`${INBOX}?error=invalid`);
 let result:string;
 try{result=await sendTestimonialReviewMail(id,admin.uid,true);}catch{result='failed';}
 redirect(`${INBOX}?status=${status}&mail=${encodeURIComponent(result)}`);
}

export async function saveIdentityVerification(form:FormData):Promise<void>{
 const admin=await requireAdmin(),id=form.get('id'),method=form.get('method');
 const status=form.get('status'),tab=status==='approved'||status==='rejected'?status:'pending';
 let saved=false;
 try{if(typeof id==='string')saved=await recordTestimonialVerification(id,method,form.get('confirmed')==='on',admin.uid);}catch{/* private failure, no details exposed */}
 if(!saved)redirect(`${INBOX}?status=${tab}&error=verification`);
 redirect(`${INBOX}?status=${tab}&saved=verification`);
}
