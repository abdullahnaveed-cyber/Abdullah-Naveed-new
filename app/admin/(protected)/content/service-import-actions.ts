'use server';

import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { MAX_SERVICE_ROWS, MAX_SERVICE_FILE, validateServiceRow, serviceTitleKey, serviceSlug, type ServiceRow } from '@/lib/service-bulk-import';

export type ServiceImportResult = { error?: string; added?: number; skipped?: string[] };
export async function importServices(raw: unknown, options: unknown): Promise<ServiceImportResult> {
  await requireAdmin();
  if (!Array.isArray(raw) || !raw.length || raw.length > MAX_SERVICE_ROWS || Buffer.byteLength(JSON.stringify(raw), 'utf8') > MAX_SERVICE_FILE) return { error: 'Invalid import size. Use 1–100 services.' };
  if (!options || typeof options !== 'object' || Array.isArray(options)) return { error: 'Invalid publication settings.' };
  const o = options as Record<string, unknown>;
  if (['publishDetail', 'showWorkWithMe', 'showConsulting', 'allowIndexing'].some(k => typeof o[k] !== 'boolean')) return { error: 'Invalid publication settings.' };
  const rows: ServiceRow[] = [], titles = new Set<string>(), slugs = new Set<string>();
  for (const value of raw) {
    const row = validateServiceRow(value);
    if (!row || titles.has(serviceTitleKey(row.title)) || slugs.has(row.slug)) return { error: 'Invalid or duplicate service row. No changes made.' };
    titles.add(serviceTitleKey(row.title)); slugs.add(row.slug); rows.push(row);
  }
  let result: ServiceImportResult;
  try {
    const db = adminDb(), col = db.collection('services');
    result = await db.runTransaction(async tx => {
      const existing = await tx.get(col);
      const archived = await tx.get(db.collection('contentTrash').where('collection', '==', 'services'));
      const usedTitles = new Set<string>(), usedSlugs = new Set<string>(), usedIds = new Set<string>();
      let maxOrder = 0;
      function reserve(data: Record<string, unknown>) {
        if (typeof data.title === 'string') usedTitles.add(serviceTitleKey(data.title));
        if (typeof data.slug === 'string' && data.slug) usedSlugs.add(data.slug);
        else if (typeof data.title === 'string') usedSlugs.add(serviceSlug(data.title));
      }
      for (const doc of existing.docs) {
        const data = doc.data(); reserve(data); usedIds.add(doc.id);
        if (typeof data.order === 'number' && Number.isFinite(data.order)) maxOrder = Math.max(maxOrder, data.order);
      }
      for (const doc of archived.docs) {
        const data = doc.data(); if (typeof data.recordId === 'string') usedIds.add(data.recordId);
        if (data.snapshot && typeof data.snapshot === 'object') reserve(data.snapshot as Record<string, unknown>);
      }
      // Also reserve the exact trash document IDs, even if a legacy record lacks metadata.
      const targets = rows.map(row => ({ row, id: createHash('sha256').update(serviceTitleKey(row.title)).digest('hex').slice(0, 24) }));
      const trash = await tx.getAll(...targets.map(({id}) => db.collection('contentTrash').doc(`services--${id}`)));
      let added = 0; const skipped: string[] = [];
      for (const [i, {row, id}] of targets.entries()) {
        if (usedTitles.has(serviceTitleKey(row.title)) || usedSlugs.has(row.slug) || usedIds.has(id) || trash[i].exists) { skipped.push(row.title); continue; }
        // Leave icon fields unset: the existing SmartIcon / Icon Studio resolver handles them.
        tx.create(col.doc(id), { ...row, order: maxOrder + (++added), publishDetail: o.publishDetail === true, showWorkWithMe: o.showWorkWithMe === true, showConsulting: o.showConsulting === true, noindex: !(o.publishDetail === true && o.allowIndexing === true), createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
        reserve(row); usedIds.add(id);
      }
      return { added, skipped };
    });
  } catch (err) {
    console.error('Service bulk import failed', err);
    return { error: 'Import could not be confirmed. No partial transaction is committed. Retry the same file; duplicates will be skipped.' };
  }
  revalidatePath('/', 'layout');
  return result;
}
