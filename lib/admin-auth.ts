import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { adminAuth, firebaseConfigured } from './firebase-admin';
import { workspaceRole } from './access-policy';
export { isAdminEmail } from './access-policy';
export const SESSION_COOKIE = 'admin_session';
export const getWorkspaceIdentity = cache(async () => {
  if (!firebaseConfigured) return null;
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;
  try {
    const decoded = await adminAuth().verifySessionCookie(value, true);
    const role = workspaceRole(decoded);
    return role ? { decoded, role } : null;
  } catch { return null; }
});
// All existing privileged pages, actions and APIs continue to reject staff.
export const getAdmin = cache(async () => {
  const identity = await getWorkspaceIdentity();
  return identity?.role === 'admin' ? identity.decoded : null;
});
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}
