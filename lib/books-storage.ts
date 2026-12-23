// Books file storage — server only. Never import from a client component.
//
// Primary backend: Supabase Storage (free tier, no card / no Firebase Blaze
// billing needed). Files live in a PRIVATE bucket; only this server code,
// using the service-role key, can read/write them. The key never reaches
// the browser and no public bucket URL is ever handed out — files are
// streamed through /api/books/* routes after access checks.
//
// TESTING fallback: when Supabase is not configured, files are stored in
// Firestore as base64 chunks (bookFiles/{id} + chunks subcollection) via the
// Admin SDK, so Abdullah can test upload/preview/reader on the deployed site
// without any extra setup. Test mode is size-limited (Firestore free quota);
// real/large books should move to Supabase. Old firestore: files keep
// working after Supabase is added (routing is by stored-path prefix).
//
// Other fallback: Firebase Storage, only if FIREBASE_STORAGE_BUCKET is set
// AND Supabase is not configured (kept for anyone already on Blaze).
// Stored paths are prefixed with the provider ("supabase:books/<id>/pdf.pdf",
// "firebase:books/<id>/pdf.pdf" or "firestore:<fileId>") so downloads always
// hit the right backend.
import { createHash } from "crypto";
import { adminDb, adminStorage, firebaseConfigured } from "./firebase-admin";

const supabaseUrl = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const supabaseBucket = process.env.SUPABASE_BOOKS_BUCKET || "books";

export const supabaseStorageConfigured = Boolean(supabaseUrl && supabaseKey);
export const firebaseStorageConfigured = Boolean(process.env.FIREBASE_STORAGE_BUCKET);
// Test mode = no real file storage configured, but Firestore (Admin SDK) is,
// so chunk storage can stand in for testing.
export const booksStorageTestMode =
  !supabaseStorageConfigured && !firebaseStorageConfigured && firebaseConfigured;
export const booksStorageConfigured =
  supabaseStorageConfigured || firebaseStorageConfigured || booksStorageTestMode;
export const booksStorageProvider = supabaseStorageConfigured
  ? "supabase"
  : firebaseStorageConfigured
    ? "firebase"
    : booksStorageTestMode
      ? "firestore"
      : null;

// Firestore doc limit is 1 MiB. 650 KB raw -> ~867 KB base64, safely under
// the limit with field overhead. Test-mode file cap keeps free quota safe.
export const FIRESTORE_CHUNK_BYTES = 650 * 1024;
export const BOOKS_TEST_MODE_MAX_BYTES = 10 * 1024 * 1024;

export const BOOKS_STORAGE_SETUP_MESSAGE =
  "Book file storage is not set up yet. Create a free Supabase project, " +
  "make a PRIVATE Storage bucket named \"books\", then set SUPABASE_URL and " +
  "SUPABASE_SERVICE_ROLE_KEY in Vercel env and redeploy. " +
  "See BOOKS-MODULE-GUIDE.md. (No Firebase Blaze upgrade needed.)";

export const BOOKS_STORAGE_TEST_MODE_MESSAGE =
  "Test mode: files Firestore mein save ho rahi hain (choti test PDF, " +
  "max 10 MB per file, ke liye theek hai). Bari / asal books ke liye " +
  "Supabase setup karna hoga: free Supabase project, PRIVATE bucket " +
  "\"books\", phir SUPABASE_URL aur SUPABASE_SERVICE_ROLE_KEY Vercel env " +
  "mein daal kar redeploy. See BOOKS-MODULE-GUIDE.md.";

// --- Pure chunk helpers (unit-testable without Firestore) ---
export function chunkBuffer(data: Buffer, chunkBytes = FIRESTORE_CHUNK_BYTES): Buffer[] {
  if (data.length === 0) return [Buffer.alloc(0)];
  const chunks: Buffer[] = [];
  for (let i = 0; i < data.length; i += chunkBytes) {
    chunks.push(data.subarray(i, Math.min(i + chunkBytes, data.length)));
  }
  return chunks;
}
export function joinChunks(parts: Buffer[]): Buffer {
  return Buffer.concat(parts);
}
export function firestoreFileId(path: string): string {
  return createHash("sha256").update(path).digest("hex").slice(0, 40);
}

// --- Firestore chunk storage ---
async function uploadFirestore(path: string, data: Buffer, contentType: string): Promise<string> {
  if (data.length > BOOKS_TEST_MODE_MAX_BYTES) {
    throw new Error(
      `Test mode mein max 10 MB per file hai (ye file ${(data.length / 1024 / 1024).toFixed(1)} MB hai). ` +
        "Choti test PDF use karein, ya bari books ke liye Supabase setup karein " +
        "(SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY Vercel env mein).",
    );
  }
  const id = firestoreFileId(path);
  const db = adminDb();
  const metaRef = db.collection("bookFiles").doc(id);
  const chunksRef = metaRef.collection("chunks");
  // Remove any previous chunks for this path (re-upload overwrite).
  const old = await chunksRef.get();
  const parts = chunkBuffer(data);
  const batch = db.batch();
  old.docs.forEach((d) => batch.delete(d.ref));
  parts.forEach((part, i) => {
    batch.set(chunksRef.doc(String(i).padStart(4, "0")), {
      index: i,
      data: part.toString("base64"),
    });
  });
  batch.set(metaRef, {
    path,
    contentType,
    size: data.length,
    chunkCount: parts.length,
    testMode: true,
    updatedAt: new Date().toISOString(),
  });
  await batch.commit();
  return `firestore:${id}`;
}

async function downloadFirestore(id: string): Promise<Buffer | null> {
  if (!/^[a-f0-9]{40}$/.test(id)) return null;
  const db = adminDb();
  const metaRef = db.collection("bookFiles").doc(id);
  const meta = await metaRef.get();
  if (!meta.exists) return null;
  const snap = await metaRef.collection("chunks").orderBy("index").get();
  if (snap.empty) return null;
  const parts = snap.docs.map((d) => Buffer.from(String(d.data().data ?? ""), "base64"));
  const buf = joinChunks(parts);
  const expected = Number(meta.data()?.size ?? buf.length);
  return buf.length === expected ? buf : null;
}

async function deleteFirestore(id: string): Promise<boolean> {
  if (!/^[a-f0-9]{40}$/.test(id)) return false;
  const db = adminDb();
  const metaRef = db.collection("bookFiles").doc(id);
  const snap = await metaRef.collection("chunks").get();
  const batch = db.batch();
  snap.docs.forEach((d) => batch.delete(d.ref));
  batch.delete(metaRef);
  await batch.commit();
  return true;
}

// --- Supabase helpers ---
function supabaseHeaders(contentType?: string): Record<string, string> {
  return {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    ...(contentType ? { "Content-Type": contentType } : {}),
  };
}
function objectUrl(path: string): string {
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${supabaseUrl}/storage/v1/object/${encodeURIComponent(supabaseBucket)}/${encoded}`;
}

export async function uploadBookFile(
  path: string,
  data: Buffer,
  contentType: string,
): Promise<string> {
  if (supabaseStorageConfigured) {
    const res = await fetch(objectUrl(path), {
      method: "POST",
      headers: { ...supabaseHeaders(contentType), "x-upsert": "true" },
      body: new Uint8Array(data),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(
        `Supabase upload failed (${res.status}). Check the private "${supabaseBucket}" bucket exists and SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are correct. ${detail.slice(0, 200)}`,
      );
    }
    return `supabase:${path}`;
  }
  if (firebaseStorageConfigured) {
    await adminStorage().bucket().file(path).save(data, { contentType, resumable: false });
    return `firebase:${path}`;
  }
  if (booksStorageTestMode) {
    return uploadFirestore(path, data, contentType);
  }
  throw new Error(BOOKS_STORAGE_SETUP_MESSAGE);
}

function parseStoredPath(storedPath: string) {
  const [provider, ...rest] = storedPath.split(":");
  const hasPrefix = provider === "supabase" || provider === "firebase" || provider === "firestore";
  return { provider: hasPrefix ? provider : null, path: hasPrefix ? rest.join(":") : storedPath };
}

export async function downloadBookFile(storedPath: string): Promise<Buffer | null> {
  if (!storedPath || storedPath.includes("..")) return null;
  const { provider, path } = parseStoredPath(storedPath);
  if (!path) return null;
  try {
    if (provider === "firestore") {
      if (!firebaseConfigured) return null;
      return await downloadFirestore(path);
    }
    if (provider === "supabase" || (!provider && supabaseStorageConfigured)) {
      if (!supabaseStorageConfigured) return null;
      const res = await fetch(objectUrl(path), { headers: supabaseHeaders(), cache: "no-store" });
      if (!res.ok) return null;
      return Buffer.from(await res.arrayBuffer());
    }
    if (!firebaseStorageConfigured) return null;
    const [buf] = await adminStorage().bucket().file(path).download();
    return buf;
  } catch {
    return null;
  }
}

export async function deleteBookFile(storedPath: string): Promise<boolean> {
  if (!storedPath || storedPath.includes("..")) return false;
  const { provider, path } = parseStoredPath(storedPath);
  if (!path) return false;
  try {
    if (provider === "firestore") {
      if (!firebaseConfigured) return false;
      return await deleteFirestore(path);
    }
    if (provider === "supabase" || (!provider && supabaseStorageConfigured)) {
      if (!supabaseStorageConfigured) return false;
      const res = await fetch(objectUrl(path), { method: "DELETE", headers: supabaseHeaders() });
      return res.ok || res.status === 404;
    }
    if (!firebaseStorageConfigured) return false;
    await adminStorage().bucket().file(path).delete({ ignoreNotFound: true });
    return true;
  } catch { return false; }
}
