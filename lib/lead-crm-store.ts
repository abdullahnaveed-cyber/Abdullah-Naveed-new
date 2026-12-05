import type { Query } from 'firebase-admin/firestore';
import { FieldValue } from 'firebase-admin/firestore';
import { randomUUID } from 'node:crypto';
import { adminDb } from './firebase-admin';
import { crmFields, LEAD_PAGE_SIZE, validLeadId, validStatus, validPriority, validLeadSource, type validateCrmForm } from './lead-crm';

// Cursor pagination uses Firestore document snapshots so equal timestamps do not skip records.
export async function readLeadPage(params: {status?: string;kind?: string;priority?: string;source?: string;after?: string;before?: string}) {
  const col = adminDb().collection('leads');
  let q: Query = col.orderBy('createdAt','desc');
  if (validStatus(params.status)) q = q.where('status','==',params.status);
  if (validPriority(params.priority)) q = q.where('priority','==',params.priority);
  if (validLeadSource(params.source)) q = q.where('source','==',params.source);
  if (params.kind === 'enrollment') q = q.where('intent','==','enrollment');
  const backwards = validLeadId(params.before);
  const cursorId = backwards ? params.before : params.after;
  const cursor = validLeadId(cursorId) ? await col.doc(cursorId).get() : null;
  const active = !!cursor?.exists && cursor.get('createdAt') != null;
  const reverse = backwards && active;
  const snap = await (reverse ? q.endBefore(cursor!).limitToLast(LEAD_PAGE_SIZE+1) : active ? q.startAfter(cursor!).limit(LEAD_PAGE_SIZE+1) : q.limit(LEAD_PAGE_SIZE+1)).get();
  const extra = snap.docs.length > LEAD_PAGE_SIZE;
  const docs = reverse && extra ? snap.docs.slice(1) : snap.docs.slice(0,LEAD_PAGE_SIZE);
  return { docs, previous: docs.length && (reverse ? extra : active) ? docs[0].id : '', next: docs.length && (reverse ? active : extra) ? docs[docs.length-1].id : '', staleCursor: !!cursorId && !active };
}

export async function writeLeadCrm(input: NonNullable<ReturnType<typeof validateCrmForm>>) {
  const db = adminDb(), ref = db.collection('leads').doc(input.id);
  return db.runTransaction(async tx => {
    const doc = await tx.get(ref);
    if (!doc.exists) return 'missing' as const;
    if (crmFields(doc.data() ?? {}).crmRevision !== input.revision) return 'conflict' as const;
    tx.update(ref, {...input.patch, crmRevision: randomUUID(), crmUpdatedAt: FieldValue.serverTimestamp()});
    return 'saved' as const;
  });
}
