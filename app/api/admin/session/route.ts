import { readBoundedJson } from "@/lib/request-security";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, firebaseConfigured } from "@/lib/firebase-admin";
import { SESSION_COOKIE } from "@/lib/admin-auth";

import { workspaceRole, sessionRequestAllowed, recentAuthentication } from "@/lib/access-policy";
import { recordSessionAudit } from "@/lib/admin-audit";

export const runtime = "nodejs";
const MAX_AGE_MS = 5 * 24 * 60 * 60 * 1000;

// Exchange a fresh Firebase ID token for an httpOnly session cookie (admins only).
export async function POST(req: Request) {
  if (!sessionRequestAllowed(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  if (!firebaseConfigured) return NextResponse.json({ error: "Admin isn't configured yet." }, { status: 503 });
  const input = await readBoundedJson(req, 24 * 1024);
  if (!input.ok) return NextResponse.json({ error: input.error }, { status: input.status });
  const body = input.value;
  const idToken = body && typeof body === "object" && "idToken" in body ? body.idToken : undefined;
  if (typeof idToken !== "string" || !idToken || idToken.length > 20000) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  try {
    const auth = adminAuth();
    const decoded = await auth.verifyIdToken(idToken, true);
    const role = workspaceRole(decoded);
    if (!role) return NextResponse.json({ error: "This account isn't allowed." }, { status: 403 });
    if (!recentAuthentication(decoded.auth_time)) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
    const session = await auth.createSessionCookie(idToken, { expiresIn: MAX_AGE_MS });
    (await cookies()).set(SESSION_COOKIE, session, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE_MS / 1000,
    });
    // Plain flag (not the session): lets the public site skip the admin check for normal visitors.
    const jar = await cookies();
    if (role === "admin") jar.set("admin_hint", "1", { httpOnly: false, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE_MS / 1000 });
    else jar.delete("admin_hint");
    await recordSessionAudit(decoded.uid, role);
    return NextResponse.json({ ok: true, role });
  } catch (err) {
    console.error("admin session failed");
    return NextResponse.json({ error: "Sign-in failed." }, { status: 401 });
  }
}
