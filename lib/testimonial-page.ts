import { FieldPath, type Query } from 'firebase-admin/firestore';
import { adminDb } from './firebase-admin';
import type { ReviewStatus } from './testimonial-submissions';
const ID = /^[A-Za-z0-9_-]{1,80}$/;
export const TESTIMONIAL_PAGE_SIZE = 25;
// Stable document-ID ordering includes legacy records without timestamps.
export async function readTestimonialPage(status: ReviewStatus, after?: string, before?: string) {
  const backwards = typeof before === 'string' && ID.test(before);
  const raw = backwards ? before : after;
  const cursor = typeof raw === 'string' && ID.test(raw) ? raw : '';
  const q: Query = adminDb().collection('testimonialSubmissions').where('status','==',status).orderBy(FieldPath.documentId());
  const reverse = backwards && !!cursor;
  const snap = await (reverse ? q.endBefore(cursor).limitToLast(TESTIMONIAL_PAGE_SIZE+1) : cursor ? q.startAfter(cursor).limit(TESTIMONIAL_PAGE_SIZE+1) : q.limit(TESTIMONIAL_PAGE_SIZE+1)).get();
  const extra = snap.docs.length > TESTIMONIAL_PAGE_SIZE;
  const docs = reverse && extra ? snap.docs.slice(1) : snap.docs.slice(0,TESTIMONIAL_PAGE_SIZE);
  return {docs, previous:docs.length && (reverse?extra:!!cursor)?docs[0].id:'', next:docs.length && (reverse?true:extra)?docs[docs.length-1].id:''};
}
