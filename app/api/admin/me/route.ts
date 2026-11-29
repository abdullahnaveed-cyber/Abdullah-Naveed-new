import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";
import { SESSION_COOKIE } from "@/lib/admin-auth";
import { getSettings, SETTINGS_LABELS } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Tells the site whether the visitor is a logged-in admin. Only admins get the settings.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    const session = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!session) return NextResponse.json({ admin: false }, { headers });
    const decoded = await adminAuth().verifySessionCookie(session, true);
    const allowed = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    const isAdmin = !!decoded.email && allowed.includes(decoded.email.toLowerCase());
    if (!isAdmin) return NextResponse.json({ admin: false }, { headers });
    return NextResponse.json({ admin: true, settings: await getSettings(), labels: SETTINGS_LABELS }, { headers });
  } catch {
    return NextResponse.json({ admin: false }, { headers });
  }
}
