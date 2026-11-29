// Server-only Firebase Admin helpers. Never import this from a client component.
import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function extractPem(raw: string, source: string): string {
  // Strip single- or double-escaped \r / \n BEFORE filtering Base64 chars,
  // so removing '\' never leaves stray 'n' or 'r' characters inside the key body.
  const cleaned = raw.replace(/\\n/g, "\n").replace(/\\r/g, "");

  const match = cleaned.match(
    /-----BEGIN (RSA )?PRIVATE KEY-----([\s\S]*?)-----END (RSA )?PRIVATE KEY-----/,
  );

  if (!match) {
    throw new Error(
      `[firebase-admin] ${source} is missing PEM headers/footers (length=${raw.length}). ` +
        `If using a multi-line value in .env, wrap it in quotes or use single-line \\n escapes.`,
    );
  }

  const label = match[1] ? "RSA PRIVATE KEY" : "PRIVATE KEY";
  const body = match[2].replace(/[^A-Za-z0-9+/=]/g, "");

  if (body.length < 100) {
    throw new Error(
      `[firebase-admin] ${source} PEM body is truncated (base64 length=${body.length}).`,
    );
  }

  const lines = body.match(/.{1,64}/g) ?? [];
  return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----\n`;
}

export function readPrivateKey(): string {
  const b64 = process.env.FIREBASE_PRIVATE_KEY_BASE64?.trim();
  if (b64) {
    const decoded = Buffer.from(b64, "base64").toString("utf8");
    // Handles base64 of either the PEM key alone OR the entire service-account.json
    if (decoded.trimStart().startsWith("{")) {
      const parsed = JSON.parse(decoded) as { private_key?: string };
      if (!parsed.private_key) {
        throw new Error("[firebase-admin] FIREBASE_PRIVATE_KEY_BASE64 JSON has no private_key field.");
      }
      return extractPem(parsed.private_key, "FIREBASE_PRIVATE_KEY_BASE64 (JSON)");
    }
    return extractPem(decoded, "FIREBASE_PRIVATE_KEY_BASE64");
  }

  const raw = process.env.FIREBASE_PRIVATE_KEY?.trim();
  if (raw) {
    return extractPem(raw, "FIREBASE_PRIVATE_KEY");
  }

  throw new Error("[firebase-admin] Neither FIREBASE_PRIVATE_KEY_BASE64 nor FIREBASE_PRIVATE_KEY is set.");
}

export const firebaseConfigured = Boolean(
  process.env.FIREBASE_PROJECT_ID?.trim() &&
    process.env.FIREBASE_CLIENT_EMAIL?.trim() &&
    (process.env.FIREBASE_PRIVATE_KEY?.trim() || process.env.FIREBASE_PRIVATE_KEY_BASE64?.trim()),
);

function app() {
  if (getApps().length) return getApp();
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID!.trim(),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL!.trim(),
      privateKey: readPrivateKey(),
    }),
  });
}

export const adminDb = () => getFirestore(app());
export const adminAuth = () => getAuth(app());
