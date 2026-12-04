import 'server-only';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase-admin';
import { parseSubmission, parseReviewEdits, reviewedSubmission, publicationFields } from '@/lib/testimonial-submissions';

const ID = /^[A-Za-z0-9_-]{1,80}$/;

// Only pending submissions may be edited. Never overwrite the original feedback,
// contact details, consent, rating, or submitter's photo privacy preference.
export async function editPendingSubmission(id: string, input: unknown, adminId: string): Promise<boolean> {
  const edits = parseReviewEdits(input);
  if (!ID.test(id) || !edits || !adminId) return false;
  const db = adminDb();
  const ref = db.collection('testimonialSubmissions').doc(id);
  return db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    const raw = snap.data();
    const original = parseSubmission(raw);
    if (!snap.exists || raw?.status !== 'pending' || !original) return false;
    tx.update(ref, {
      reviewEdits: { ...edits, removePhoto: edits.removePhoto || original.photoPrivate === true },
      editedAt: FieldValue.serverTimestamp(),
      editedBy: adminId,
    });
    return true;
  });
}

// Create the public record and record the decision atomically. The deterministic
// public ID keeps the existing content-editor privacy check working.
export async function moderateSubmission(id: string, decision: 'approve' | 'reject', adminId: string, videoReviewed = false): Promise<boolean> {
  if (!ID.test(id) || !adminId || (decision !== 'approve' && decision !== 'reject')) return false;
  const db = adminDb();
  const ref = db.collection('testimonialSubmissions').doc(id);
  const publishedId = `submission-${id}`;
  const publicRef = db.collection('testimonials').doc(publishedId);
  return db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    const raw = snap.data();
    if (!snap.exists || raw?.status !== 'pending') return false;
    const audit = { reviewedAt: FieldValue.serverTimestamp(), reviewedBy: adminId };
    if (decision === 'reject') {
      tx.update(ref, { ...audit, status: 'rejected' });
      return true;
    }
    const data = reviewedSubmission(raw);
    if (!data || (data.videoUrl && !videoReviewed)) return false;
    if ((await tx.get(publicRef)).exists) return false;
    tx.create(publicRef, {
      ...publicationFields(data),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    tx.update(ref, { ...audit, status: 'approved', publishedId });
    return true;
  });
}
