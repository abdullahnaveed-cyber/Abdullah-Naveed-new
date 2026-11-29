import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { adminAuth, firebaseConfigured } from "./firebase-admin";

export const SESSION_COOKIE = "admin_session";

export const isAdminEmail = (email?: string | null) =>
  !!email &&
  (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());

// Returns the verified admin (or null). Revoked/expired cookies and non-admin emails are rejected.
export const getAdmin = cache(async () => {
  if (!firebaseConfigured) return null;
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;
  try {
    const decoded = await adminAuth().verifySessionCookie(value, true);
    return isAdminEmail(decoded.email) ? decoded : null;
  } catch {
    return null;
  }
});

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
