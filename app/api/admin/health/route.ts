// TEMPORARY diagnostic. Shows whether the server-side Firebase env values look right.
// It never prints secrets. DELETE this file once admin login works.
import { NextResponse } from "next/server";
import { cert } from "firebase-admin/app";
import { readPrivateKey } from "@/lib/firebase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const pid = process.env.FIREBASE_PROJECT_ID ?? "";
  const email = process.env.FIREBASE_CLIENT_EMAIL ?? "";
  const rawKey = process.env.FIREBASE_PRIVATE_KEY ?? process.env.FIREBASE_PRIVATE_KEY_BASE64 ?? "";
  const key = readPrivateKey();
  const publicPid = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "";

  const report: Record<string, unknown> = {
    projectId: { set: !!pid, value: pid, matchesPublicProjectId: pid === publicPid, publicValue: publicPid, hasSpaceOrQuote: /[\s"']/.test(pid) },
    clientEmail: {
      set: !!email,
      domainPart: email.split("@")[1] ?? "(no @ found)",
      endsWithProjectServiceAccount: email.endsWith(`@${pid}.iam.gserviceaccount.com`),
      hasSpaceOrQuote: /[\s"']/.test(email),
      looksLikeAdminSdkAccount: email.startsWith("firebase-adminsdk-"),
    },
    privateKey: {
      set: !!rawKey,
      startsCorrectly: key.trimStart().startsWith("-----BEGIN PRIVATE KEY-----"),
      endsCorrectly: key.trimEnd().endsWith("-----END PRIVATE KEY-----"),
      hasRealNewlines: key.includes("\n"),
      length: key.length,
    },
    adminEmails: { count: (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim()).filter(Boolean).length },
  };

  try {
    const credential = cert({ projectId: pid, clientEmail: email, privateKey: key });
    await credential.getAccessToken();
    report.googleTokenTest = "OK - Google accepted these credentials";
  } catch (err) {
    report.googleTokenTest = "FAILED: " + (err instanceof Error ? err.message : String(err)).slice(0, 300);
  }
  return NextResponse.json(report, { headers: { "Cache-Control": "no-store" } });
}
