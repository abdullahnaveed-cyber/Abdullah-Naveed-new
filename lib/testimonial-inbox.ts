import 'server-only';
import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from './firebase-admin';
import { nextQuota, parseSubmission, publicationFields, type Submission } from './testimonial-submissions';
export async function saveSubmissionWithReference(data: Submission): Promise<string|null> {
  const db = adminDb();
  const emailKey = createHash('sha256').update(data.email).digest('hex');
  const quota = db.collection('testimonialSubmissionLimits');
  const perEmail = quota.doc('email-' + emailKey), global = quota.doc('global');
  const ref = db.collection('testimonialSubmissions').doc();
  const now = Date.now();
  return db.runTransaction(async tx => {
    const [a,b] = await Promise.all([tx.get(perEmail),tx.get(global)]);
    const one = nextQuota(a.data(), now, 3, 24 * 60 * 60_000);
    const all = nextQuota(b.data(), now, 150, 60 * 60_000);
    if (!one || !all) return null;
    tx.set(perEmail, one); tx.set(global, all);
    tx.create(ref, {...data, status: 'pending', createdAt: FieldValue.serverTimestamp()});
    return ref.id;
  });
}
export async function saveSubmission(data:Submission):Promise<boolean>{return Boolean(await saveSubmissionWithReference(data));}
// Never write public records before this explicit, authenticated admin action.
export async function moderateSubmission(id: string, decision: 'approve' | 'reject', reviewer: string) {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id) || (decision !== 'approve' && decision !== 'reject')) throw new Error('Invalid review action.');
  const db = adminDb(), source = db.collection('testimonialSubmissions').doc(id), dest = db.collection('testimonials').doc('submission-' + id);
  return db.runTransaction(async tx => {
    const snap = await tx.get(source);
    const existing = snap.data();
    if (!existing || existing.status !== 'pending') return false;
    if (decision === 'approve') {
      const data = parseSubmission(existing);
      if (!data) return false;
      // create, never overwrite a manually edited testimonial or another submission.
      tx.create(dest, {...publicationFields(data), createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp()});
    }
    tx.update(source, {status: decision === 'approve' ? 'approved' : 'rejected', reviewedAt: FieldValue.serverTimestamp(), reviewedBy: reviewer, ...(decision === 'approve' ? {publishedId: dest.id} : {})});
    return true;
  });
}
