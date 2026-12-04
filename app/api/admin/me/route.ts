import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { getSettings, SETTINGS_LABELS } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Tells the site whether the visitor is a logged-in admin. Only admins get the settings.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    if (!await getAdmin()) return NextResponse.json({ admin: false }, { headers });
    return NextResponse.json({ admin: true, settings: await getSettings(), labels: SETTINGS_LABELS }, { headers });
  } catch {
    return NextResponse.json({ admin: false }, { headers });
  }
}
