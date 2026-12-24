import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { BOOKS_TEST_MODE_MAX_BYTES, booksStorageConfigured, booksStorageTestMode, chunkBuffer } from "@/lib/books-storage";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Receives ONE 1.5 MB slice of an admin file upload (see
// components/admin/chunkedUpload.ts). Slices are parked in Firestore
// uploadChunks/{uploadId}/chunks (base64, split under the 1 MiB doc limit)
// until /finalize reassembles, verifies and stores the file. This keeps
// every request below Next.js/Vercel body limits, so an 8 MB test-mode
// book PDF no longer crashes Save into the error boundary.
const MAX_CHUNK_BYTES = 1536 * 1024;
const MAX_FILE_BYTES = 60 * 1024 * 1024;

export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "admin only" }, { status: 401 });
  if (!booksStorageConfigured) return NextResponse.json({ error: "File storage is not set up." }, { status: 503 });
  const uploadId = req.headers.get("x-upload-id") ?? "";
  const index = Number(req.headers.get("x-chunk-index"));
  const totalChunks = Number(req.headers.get("x-total-chunks"));
  const totalBytes = Number(req.headers.get("x-total-bytes"));
  if (!/^[a-f0-9]{32}$/.test(uploadId) || !Number.isInteger(index) || !Number.isInteger(totalChunks)
    || index < 0 || totalChunks < 1 || totalChunks > 100 || index >= totalChunks
    || !Number.isFinite(totalBytes) || totalBytes <= 0)
    return NextResponse.json({ error: "Invalid upload request. Refresh the page and try again." }, { status: 400 });
  const cap = booksStorageTestMode ? BOOKS_TEST_MODE_MAX_BYTES : MAX_FILE_BYTES;
  if (totalBytes > cap)
    return NextResponse.json({ error: booksStorageTestMode
      ? `Test mode allows a maximum of 10 MB per file (this file is ${(totalBytes / 1024 / 1024).toFixed(1)} MB). Use a smaller test PDF, or set up Supabase for large books.`
      : `The file can be a maximum of 60 MB (this one is ${(totalBytes / 1024 / 1024).toFixed(1)} MB).` }, { status: 413 });
  const buf = Buffer.from(await req.arrayBuffer().catch(() => new ArrayBuffer(0)));
  if (buf.length === 0 || buf.length > MAX_CHUNK_BYTES)
    return NextResponse.json({ error: "An upload part is empty or too large. Please try again." }, { status: 400 });
  try {
    const db = adminDb();
    const metaRef = db.collection("uploadChunks").doc(uploadId);
    const parts = chunkBuffer(buf); // 650 KB pieces, each a safe Firestore doc
    const batch = db.batch();
    parts.forEach((part, sub) => {
      const globalIndex = index * 4 + sub; // max 3 sub-parts per 1.5 MB slice
      batch.set(metaRef.collection("chunks").doc(String(globalIndex).padStart(5, "0")), {
        index: globalIndex, data: part.toString("base64"),
      });
    });
    batch.set(metaRef, { totalChunks, totalBytes, updatedAt: new Date().toISOString() }, { merge: true });
    await batch.commit();
  } catch (e) {
    return NextResponse.json({ error: `The upload could not be saved: ${e instanceof Error ? e.message.slice(0, 200) : "storage error"}` }, { status: 502 });
  }
  return NextResponse.json({ ok: true, index });
}
