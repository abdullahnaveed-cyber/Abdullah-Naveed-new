import { NextResponse } from 'next/server';
import { firebaseConfigured } from '@/lib/firebase-admin';
import { MAX_TESTIMONIAL_BODY, parseSubmission } from '@/lib/testimonial-submissions';
import { saveSubmissionWithReference } from '@/lib/testimonial-inbox';
export const runtime = 'nodejs';
const fail = (error: string, status: number) => NextResponse.json({error}, {status, headers: {'Cache-Control':'no-store'}});
export async function POST(req: Request) {
  if (!firebaseConfigured) return fail('Feedback is temporarily unavailable. Please try again later.',503);
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return fail('Invalid request format.',415);
  if (Number(req.headers.get('content-length')) > MAX_TESTIMONIAL_BODY) return fail('Request is too large.',413);
  // Bound even chunked requests; do not accept file uploads or arbitrary payloads.
  let value: unknown;
  try {
    const reader = req.body?.getReader();
    if (!reader) return fail('Invalid request.',400);
    const decoder = new TextDecoder('utf-8',{fatal:true});
    let size=0, text='';
    while (true) {
      const {done,value:chunk} = await reader.read();
      if (done) break;
      size += chunk.byteLength;
      if (size > MAX_TESTIMONIAL_BODY) { await reader.cancel(); return fail('Request is too large.',413); }
      text += decoder.decode(chunk,{stream:true});
    }
    value=JSON.parse(text+decoder.decode());
  } catch { return fail('Invalid request.',400); }
  if (value && typeof value === 'object' && 'website' in value && value.website) return fail('Unable to submit this request.',400);
  const data = parseSubmission(value);
  if (!data) return fail('Please check your details, choose 1–5 stars, write 10–800 characters and agree to publication.',400);
  try {
    const reference=await saveSubmissionWithReference(data);
    if (!reference) return fail('Submission limit reached. Please try again later.',429);
    return NextResponse.json({ok:true,status:'pending',reference},{status:201,headers:{'Cache-Control':'no-store'}});
  } catch { console.error('Testimonial submission failed'); return fail('Could not save your feedback. Please try again.',503); }
}
