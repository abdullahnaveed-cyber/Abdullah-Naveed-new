// Server-only Firebase Admin helpers. Never import this from a client component.
import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

export const firebaseConfigured = Boolean(
  process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    (process.env.FIREBASE_PRIVATE_KEY || process.env.FIREBASE_PRIVATE_KEY_BASE64),
);

// Rebuilds a clean PEM from whatever got pasted into the env var.
export function readPrivateKey(): string {
  const b64 = process.env.FIREBASE_PRIVATE_KEY_BASE64?.trim();
  let key = b64 ? Buffer.from(b64, "base64").toString("utf8") : process.env.FIREBASE_PRIVATE_KEY ?? "";
  key = key.replace(/\\n/g, "\n");
  const m = key.match(/-----BEGIN PRIVATE KEY-----([\s\S]*?)-----END PRIVATE KEY-----/);
  if (!m) return key.trim();
  const body = m[1].replace(/[^A-Za-z0-9+/=]/g, "");
  return `-----BEGIN PRIVATE KEY-----\n${(body.match(/.{1,64}/g) ?? []).join("\n")}\n-----END PRIVATE KEY-----\n`;
}

function app() {
  if (getApps().length) return getApp();
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID!,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
      privateKey: readPrivateKey(),
    }),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || undefined,
  });
}

export const adminDb = () => getFirestore(app());
export const adminAuth = () => getAuth(app());
// OPTIONAL fallback only: book files normally live in Supabase Storage
// (free tier, lib/books-storage.ts) so no Firebase Blaze billing is needed.
// Firebase Storage is used only if FIREBASE_STORAGE_BUCKET is set and
// Supabase env vars are not.
export const adminStorage = () => getStorage(app());
export const storageConfigured = Boolean(process.env.FIREBASE_STORAGE_BUCKET);
