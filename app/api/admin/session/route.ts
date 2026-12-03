import { readBoundedJson } from "@/lib/request-security";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, firebaseConfigured } from "@/lib/firebase-admin";
import { SESSION_COOKIE, isAdminEmail } from "@/lib/admin-auth";

export const runtime = "nodejs";
const MAX_AGE_MS = 5 * 24 * 60 * 60 * 1000;

// Exchange a fresh Firebase ID token for an httpOnly session cookie (admins only).
export async function POST(req: Request) {
  if (!firebaseConfigured) return NextResponse.json({ error: "Admin isn't configured yet." }, { status: 503 });
  const input = await readBoundedJson(req, 24 * 1024);
  if (!input.ok) return NextResponse.json({ error: input.error }, { status: input.status });
  const body = input.value;
  const idToken = body && typeof body === "object" && "idToken" in body ? body.idToken : undefined;
  if (typeof idToken !== "string" || !idToken || idToken.length > 20000) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  try {
    const auth = adminAuth();
    const decoded = await auth.verifyIdToken(idToken, true);
    if (!isAdminEmail(decoded.email)) return NextResponse.json({ error: "This account isn't allowed." }, { status: 403 });
    if (Date.now() / 1000 - decoded.auth_time > 300) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
    const session = await auth.createSessionCookie(idToken, { expiresIn: MAX_AGE_MS });
    (await cookies()).set(SESSION_COOKIE, session, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE_MS / 1000,
    });
    // Plain flag (not the session): lets the public site skip the admin check for normal visitors.
    (await cookies()).set("admin_hint", "1", { httpOnly: false, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE_MS / 1000 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin session failed");
    return NextResponse.json({ error: "Sign-in failed." }, { status: 401 });
  }
}
