// Existing administrator allowlist remains authoritative. Staff are identified by immutable Firebase UIDs.
export type WorkspaceRole = 'admin' | 'staff';
const list = (raw: string | undefined) => (raw ?? '').split(',').map(s => s.trim()).filter(Boolean);
export function isAdminEmail(email?: string | null): boolean {
  return !!email && list(process.env.ADMIN_EMAILS).some(s => s.toLowerCase() === email.toLowerCase());
}
export function staffPermissions(uid:string){const legacy=!!uid&&list(process.env.STAFF_UIDS).includes(uid),editor=!!uid&&list(process.env.STAFF_EDITOR_UIDS).includes(uid),manager=!!uid&&list(process.env.STAFF_MANAGER_UIDS).includes(uid);return {legacy,editor,manager,content:legacy||editor,operations:legacy||manager};}
export function workspaceRole(identity: {uid: string; email?: string | null; email_verified?: boolean}): WorkspaceRole | null {
  if (isAdminEmail(identity.email)) {
    return process.env.ADMIN_REQUIRE_VERIFIED_EMAIL === 'true' && identity.email_verified !== true ? null : 'admin';
  }
  const staff=staffPermissions(identity.uid);return staff.legacy||staff.editor||staff.manager?'staff':null;
}
export function sessionRequestAllowed(req: Request): boolean {
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin' && site !== 'none') return false;
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(req.url).origin; } catch { return false; }
}

// Firebase's auth_time is in seconds. Reject malformed and future-dated claims as well as stale logins.
export function recentAuthentication(authTime: unknown, now = Date.now() / 1000): boolean {
  return typeof authTime === 'number' && Number.isSafeInteger(authTime) && authTime > 0 && Number.isFinite(now) && authTime <= now + 30 && now - authTime <= 300;
}
