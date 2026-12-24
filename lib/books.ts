// Books module — server only. Never import from a client component.
// Model: books / bookReaders / bookAccess / bookPaymentRequests in Firestore
// (free Spark plan). PDFs + covers live in private file storage — Supabase
// Storage free tier by default, Firebase Storage only as optional fallback
// (see lib/books-storage.ts; no Blaze billing needed). All access goes
// through this server code, so a
// book file is only ever streamed by /api/books/[id]/file after a session +
// assignment check. Readers are created by the admin only — no registration.
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { adminDb, firebaseConfigured } from "./firebase-admin";
import { deleteBookFile, downloadBookFile } from "./books-storage";
import { readSeoFields, type SeoFields } from "./seo-fields";
export { deleteBookFile, downloadBookFile };

export const BOOKS_SESSION_COOKIE = "books_reader_session";
export const PAYMENT_ACCOUNTS = [
  { method: "Sadapay", number: "0335-3826046" },
  { method: "Nayapay", number: "0335-3826046" },
  { method: "JazzCash", number: "0335-3826046" },
] as const;
export const cardPaymentsConfigured = Boolean(
  process.env.SAFEPAY_SECRET_KEY && process.env.SAFEPAY_PUBLIC_KEY,
);

export type Book = SeoFields & {
  id: string; slug: string; title: string; description: string; coverPath: string;
  pdfPath: string; previewPdfPath: string; previewText: string;
  previewPages: number; isFree: boolean; pricePkr: number | null;
  published: boolean; order: number;
};
export type BookReader = { id: string; name: string; loginId: string; contact: string; active: boolean };
export type BookAccess = { id: string; readerId: string; bookId: string; source: string };
export type PaymentRequest = {
  id: string; bookId: string; bookTitle: string; name: string; contact: string;
  method: string; reference: string; note: string; status: string; createdAt: string;
};

const s = (v: unknown) => (typeof v === "string" ? v : "");
const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
function mapBook(id: string, d: Record<string, unknown>): Book {
  return {
    ...readSeoFields(d), id, slug: s(d.slug), title: s(d.title), description: s(d.description), coverPath: s(d.coverPath),
    pdfPath: s(d.pdfPath), previewPdfPath: s(d.previewPdfPath), previewText: s(d.previewText),
    previewPages: Math.max(1, Math.min(50, Math.floor(n(d.previewPages) || 5))), // default: first 5 pages free
    isFree: d.isFree === true, pricePkr: n(d.pricePkr),
    published: d.published === true, order: n(d.order) ?? 0,
  };
}
export async function listBooks(publishedOnly = true): Promise<Book[]> {
  if (!firebaseConfigured) return [];
  try {
    const snap = await adminDb().collection("books").get();
    return snap.docs.map((doc) => mapBook(doc.id, doc.data()))
      .filter((b) => b.title.trim() && (!publishedOnly || b.published))
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  } catch { return []; }
}
// Admin list: EVERY book doc (draft + published, even empty-title records
// so they can be fixed/deleted), with the failure reason surfaced instead
// of a silent empty list. Public listBooks() above stays graceful.
export async function listBooksAdmin(): Promise<{ books: Book[]; error: string | null }> {
  if (!firebaseConfigured) return { books: [], error: "Firebase is not configured on the server (missing FIREBASE_* env vars), so books cannot be loaded." };
  try {
    const snap = await adminDb().collection("books").get();
    const books = snap.docs.map((doc) => mapBook(doc.id, doc.data()))
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
    return { books, error: null };
  } catch (e) {
    const code = (e as { code?: string })?.code;
    return { books: [], error: `Could not load books from Firestore${code ? ` (${code})` : ""}. Check Firebase env vars / service account permissions, then refresh.` };
  }
}
export async function getBook(id: string): Promise<Book | null> {
  if (!firebaseConfigured || !/^[A-Za-z0-9_-]{1,80}$/.test(id)) return null;
  try {
    const doc = await adminDb().collection("books").doc(id).get();
    if (doc.exists) return mapBook(doc.id, doc.data() ?? {});
    if (/^[a-z0-9-]{1,120}$/.test(id)) {
      const snap = await adminDb().collection("books").where("slug", "==", id).limit(1).get();
      const hit = snap.docs[0];
      if (hit) return mapBook(hit.id, hit.data());
    }
    return null;
  } catch { return null; }
}
export async function listReaders(): Promise<BookReader[]> {
  if (!firebaseConfigured) return [];
  const snap = await adminDb().collection("bookReaders").get();
  return snap.docs.map((doc) => { const d = doc.data(); return { id: doc.id, name: s(d.name), loginId: s(d.loginId), contact: s(d.contact), active: d.active !== false }; })
    .sort((a, b) => a.name.localeCompare(b.name));
}
export async function listAccess(): Promise<BookAccess[]> {
  if (!firebaseConfigured) return [];
  const snap = await adminDb().collection("bookAccess").get();
  return snap.docs.map((doc) => { const d = doc.data(); return { id: doc.id, readerId: s(d.readerId), bookId: s(d.bookId), source: s(d.source) }; });
}
export async function listPaymentRequests(): Promise<PaymentRequest[]> {
  if (!firebaseConfigured) return [];
  const snap = await adminDb().collection("bookPaymentRequests").get();
  return snap.docs.map((doc) => { const d = doc.data(); return { id: doc.id, bookId: s(d.bookId), bookTitle: s(d.bookTitle), name: s(d.name), contact: s(d.contact), method: s(d.method), reference: s(d.reference), note: s(d.note), status: s(d.status) || "pending", createdAt: s(d.createdAt) }; })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
// Pure access rule (unit-testable): a reader may read a book only with an
// explicit assignment. Free vs paid changes how access is granted, not this.
export function hasBookAccess(access: BookAccess[], readerId: string, bookId: string): boolean {
  return access.some((a) => a.readerId === readerId && a.bookId === bookId);
}
export async function readerBookIds(readerId: string): Promise<string[]> {
  return (await listAccess()).filter((a) => a.readerId === readerId).map((a) => a.bookId);
}

// --- Reader passwords: scrypt hash, never plaintext. Admin sets the password
// and shares it himself; there is no self-registration or reset flow.
export function hashReaderPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `scrypt:${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}
export function verifyReaderPassword(password: string, stored: string): boolean {
  const [, salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

// --- Reader session: HMAC-signed cookie, books scope only (not admin).
function sessionSecret(): string {
  return process.env.BOOKS_SESSION_SECRET || process.env.FIREBASE_PRIVATE_KEY || "books-dev-secret-change-me";
}
export function signReaderSession(readerId: string): string {
  const payload = Buffer.from(JSON.stringify({ r: readerId, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 })).toString("base64url");
  const sig = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}
export function readReaderSession(value: string | undefined): string | null {
  if (!value) return null;
  const [payload, sig] = value.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { r?: string; exp?: number };
    return data.r && data.exp && data.exp > Date.now() ? data.r : null;
  } catch { return null; }
}
export async function currentReader(): Promise<BookReader | null> {
  const readerId = readReaderSession((await cookies()).get(BOOKS_SESSION_COOKIE)?.value);
  if (!readerId || !firebaseConfigured) return null;
  const doc = await adminDb().collection("bookReaders").doc(readerId).get();
  if (!doc.exists) return null;
  const d = doc.data() ?? {};
  if (d.active === false) return null;
  return { id: doc.id, name: s(d.name), loginId: s(d.loginId), contact: s(d.contact), active: true };
}
export function priceLabel(book: Book): string {
  if (book.isFree) return "Free";
  return book.pricePkr ? `Rs ${book.pricePkr.toLocaleString("en-PK")}` : "Paid";
}
