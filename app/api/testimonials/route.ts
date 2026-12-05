import { NextResponse } from 'next/server';
import { readBoundedJson } from '@/lib/request-security';
import { firebaseConfigured } from '@/lib/firebase-admin';
import { MAX_TESTIMONIAL_BODY, parseSubmission } from '@/lib/testimonial-submissions';
import { saveSubmissionWithReference } from '@/lib/testimonial-inbox';
export const runtime = 'nodejs';
const fail = (error: string, status: number) => NextResponse.json({error}, {status, headers: {'Cache-Control':'no-store'}});
export async function POST(req: Request) {
  if (!firebaseConfigured) return fail('Feedback is temporarily unavailable. Please try again later.',503);
  const input = await readBoundedJson(req, MAX_TESTIMONIAL_BODY);
  if (!input.ok) return fail(input.error,input.status);
  const value = input.value;
  if (value && typeof value === 'object' && 'website' in value && value.website) return fail('Unable to submit this request.',400);
  const data = parseSubmission(value);
  if (!data) return fail('Please check your details, choose 1–5 stars, write 10–800 characters and agree to publication.',400);
  try {
    const reference=await saveSubmissionWithReference(data);
    if (!reference) return fail('Submission limit reached. Please try again later.',429);
    return NextResponse.json({ok:true,status:'pending',reference},{status:201,headers:{'Cache-Control':'no-store'}});
  } catch { console.error('Testimonial submission failed'); return fail('Could not save your feedback. Please try again.',503); }
}
