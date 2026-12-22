// Books file storage — server only. Never import from a client component.
//
// Primary backend: Supabase Storage (free tier, no card / no Firebase Blaze
// billing needed). Files live in a PRIVATE bucket; only this server code,
// using the service-role key, can read/write them. The key never reaches
// the browser and no public bucket URL is ever handed out — files are
// streamed through /api/books/* routes after access checks.
//
// Fallback: Firebase Storage, only if FIREBASE_STORAGE_BUCKET is set AND
// Supabase is not configured (kept for anyone already on Blaze).
// Stored paths are prefixed with the provider ("supabase:books/<id>/pdf.pdf"
// or "firebase:books/<id>/pdf.pdf") so downloads always hit the right backend.
import { adminStorage } from "./firebase-admin";

const supabaseUrl = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const supabaseBucket = process.env.SUPABASE_BOOKS_BUCKET || "books";

export const supabaseStorageConfigured = Boolean(supabaseUrl && supabaseKey);
export const firebaseStorageConfigured = Boolean(process.env.FIREBASE_STORAGE_BUCKET);
export const booksStorageConfigured = supabaseStorageConfigured || firebaseStorageConfigured;
export const booksStorageProvider = supabaseStorageConfigured
  ? "supabase"
  : firebaseStorageConfigured
    ? "firebase"
    : null;
export const BOOKS_STORAGE_SETUP_MESSAGE =
  "Book file storage is not set up yet. Create a free Supabase project, " +
  "make a PRIVATE Storage bucket named \"books\", then set SUPABASE_URL and " +
  "SUPABASE_SERVICE_ROLE_KEY in Vercel env and redeploy. " +
  "See BOOKS-MODULE-GUIDE.md. (No Firebase Blaze upgrade needed.)";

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
  throw new Error(BOOKS_STORAGE_SETUP_MESSAGE);
}

export async function downloadBookFile(storedPath: string): Promise<Buffer | null> {
  if (!storedPath || storedPath.includes("..")) return null;
  const [provider, ...rest] = storedPath.split(":");
  const hasPrefix = provider === "supabase" || provider === "firebase";
  const path = hasPrefix ? rest.join(":") : storedPath;
  if (!path) return null;
  try {
    if (provider === "supabase" || (!hasPrefix && supabaseStorageConfigured)) {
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
  const [provider, ...rest] = storedPath.split(":");
  const hasPrefix = provider === "supabase" || provider === "firebase";
  const path = hasPrefix ? rest.join(":") : storedPath;
  if (!path) return false;
  try {
    if (provider === "supabase" || (!hasPrefix && supabaseStorageConfigured)) {
      if (!supabaseStorageConfigured) return false;
      const res = await fetch(objectUrl(path), { method: "DELETE", headers: supabaseHeaders() });
      return res.ok || res.status === 404;
    }
    if (!firebaseStorageConfigured) return false;
    await adminStorage().bucket().file(path).delete({ ignoreNotFound: true });
    return true;
  } catch { return false; }
}
