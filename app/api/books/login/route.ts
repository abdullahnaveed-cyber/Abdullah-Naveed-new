import { NextResponse } from "next/server";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";
import { BOOKS_SESSION_COOKIE, signReaderSession, verifyReaderPassword } from "@/lib/books";
export const dynamic = "force-dynamic";
// Books-only login. No registration endpoint exists anywhere by design:
// reader accounts are created by the admin in /admin/books.
export async function POST(req: Request) {
  if (!firebaseConfigured) return NextResponse.json({ error: "not configured" }, { status: 503 });
  const { loginId, password } = await req.json().catch(() => ({}));
  if (typeof loginId !== "string" || typeof password !== "string" || !loginId.trim() || !password)
    return NextResponse.json({ error: "missing" }, { status: 400 });
  const snap = await adminDb().collection("bookReaders").where("loginId", "==", loginId.trim().toLowerCase()).limit(1).get();
  const doc = snap.docs[0];
  const data = doc?.data();
  if (!doc || data?.active === false || !verifyReaderPassword(password, String(data?.passwordHash ?? "")))
    return NextResponse.json({ error: "invalid" }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(BOOKS_SESSION_COOKIE, signReaderSession(doc.id), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
