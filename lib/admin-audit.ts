import { FieldValue, type Transaction } from 'firebase-admin/firestore';
import { adminDb } from './firebase-admin';
import type { WorkspaceRole } from './access-policy';
export const AUDIT_COLLECTION = 'adminAuditEvents';
export const auditActions = ['session-created','content-edited','content-archived','content-restored','revision-restored','content-backup-exported','content-scheduled','content-schedule-cancelled','content-scheduled-published','staff-proposal-reviewed'] as const;
export type AuditAction = typeof auditActions[number];
export function auditRecord(actor: string, role: WorkspaceRole, action: AuditAction, collection = '') {
  if (!actor || actor.length > 128) throw Error('Invalid audit actor');
  return { actor, role, action, collection, createdAt: FieldValue.serverTimestamp(), expiresAt: new Date(Date.now() + 90 * 86400000) };
}
// Content recovery writes and their audit entry commit together. No document contents, IDs or secrets are logged.
export function auditContent(tx: Transaction, actor: string, action: AuditAction, collection: string) {
  tx.create(adminDb().collection(AUDIT_COLLECTION).doc(), auditRecord(actor,'admin',action,collection));
}
// Session logging is best-effort so logging outages cannot lock out an existing administrator.
export async function recordSessionAudit(actor: string, role: WorkspaceRole) {
  try { await adminDb().collection(AUDIT_COLLECTION).add(auditRecord(actor,role,'session-created')); }
  catch { console.error('Session audit unavailable'); }
}
export async function recordBackupAudit(actor: string, collection: string) {
  await adminDb().collection(AUDIT_COLLECTION).add(auditRecord(actor,'admin','content-backup-exported',collection));
}
