import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { getAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import {
  BOOKS_STORAGE_SETUP_MESSAGE, BOOKS_TEST_MODE_MAX_BYTES,
  booksStorageConfigured, booksStorageTestMode, joinChunks, uploadBookFile,
} from "@/lib/books-storage";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Reassembles a chunked admin upload (components/admin/chunkedUpload.ts),
// verifies size + SHA-256 + file type, stores it through the normal books
// storage layer (Firestore test mode / Supabase), links it on the book or
// resource doc, and deletes the parked chunks. Every failure returns a
// specific JSON error the admin UI shows inline — never an error page.
const MAX_FILE_BYTES = 60 * 1024 * 1024;
const ID_RE = /^[A-Za-z0-9_-]{1,80}$/;

async function cleanup(uploadId: string) {
  try {
    const db = adminDb();
    const metaRef = db.collection("uploadChunks").doc(uploadId);
    const snap = await metaRef.collection("chunks").get();
    const batch = db.batch();
    snap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(metaRef);
    await batch.commit();
  } catch { /* leftover parked chunks are harmless; finalize already decided */ }
}

export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "admin only" }, { status: 401 });
  if (!booksStorageConfigured) return NextResponse.json({ error: BOOKS_STORAGE_SETUP_MESSAGE }, { status: 503 });
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Upload request ghalat hai. Dobara try karo." }, { status: 400 });
  const uploadId = String(body.uploadId ?? "");
  const totalBytes = Number(body.totalBytes);
  const sha256 = String(body.sha256 ?? "");
  const fileName = String(body.fileName ?? "");
  const contentType = String(body.contentType ?? "");
  const target = String(body.target ?? "");
  if (!/^[a-f0-9]{32}$/.test(uploadId) || !Number.isFinite(totalBytes) || totalBytes <= 0 || !/^[a-f0-9]{64}$/.test(sha256))
    return NextResponse.json({ error: "Upload request ghalat hai. Page refresh kar ke dobara try karo." }, { status: 400 });
  const cap = booksStorageTestMode ? BOOKS_TEST_MODE_MAX_BYTES : MAX_FILE_BYTES;
  if (totalBytes > cap) {
    await cleanup(uploadId);
    return NextResponse.json({ error: booksStorageTestMode
      ? `Test mode mein max 10 MB per file hai (ye file ${(totalBytes / 1024 / 1024).toFixed(1)} MB hai). Choti test PDF use karo, ya bari books ke liye Supabase setup karo.`
      : `File max 60 MB ho sakti hai (ye ${(totalBytes / 1024 / 1024).toFixed(1)} MB hai).` }, { status: 413 });
  }

  // Resolve target path + doc field, validating ids/kinds server-side.
  let storagePath = "", collection = "", docId = "", docField = "", wantPdf = true;
  if (target === "book") {
    const bookId = String(body.bookId ?? ""), kind = String(body.kind ?? "");
    if (!ID_RE.test(bookId) || !["pdf", "previewPdf", "cover"].includes(kind))
      return NextResponse.json({ error: "Book ya file type ghalat hai." }, { status: 400 });
    wantPdf = kind !== "cover";
    const ext = kind === "cover" ? (fileName.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg") : "pdf";
    storagePath = `books/${bookId}/${kind}.${ext}`;
    collection = "books"; docId = bookId;
    docField = kind === "pdf" ? "pdfPath" : kind === "previewPdf" ? "previewPdfPath" : "coverPath";
  } else if (target === "resource") {
    const resourceId = String(body.resourceId ?? "");
    if (!ID_RE.test(resourceId)) return NextResponse.json({ error: "Resource ghalat hai." }, { status: 400 });
    storagePath = `resources/${resourceId}/file.pdf`;
    collection = "resources"; docId = resourceId; docField = "filePath";
  } else {
    return NextResponse.json({ error: "Upload target ghalat hai." }, { status: 400 });
  }
  if (wantPdf && contentType && contentType !== "application/pdf" && !fileName.toLowerCase().endsWith(".pdf"))
    return NextResponse.json({ error: "Sirf PDF file upload ho sakti hai." }, { status: 400 });
  if (!wantPdf && contentType && !contentType.startsWith("image/"))
    return NextResponse.json({ error: "Cover sirf image ho sakta hai (JPG/PNG/WebP)." }, { status: 400 });

  try {
    const db = adminDb();
    const snap = await db.collection("uploadChunks").doc(uploadId).collection("chunks").orderBy("index").get();
    if (snap.empty) return NextResponse.json({ error: "Upload ke hissay nahi mile. File dobara choose kar ke Save dabao." }, { status: 400 });
    const buf = joinChunks(snap.docs.map((d) => Buffer.from(String(d.data().data ?? ""), "base64")));
    if (buf.length !== totalBytes)
      return NextResponse.json({ error: `Upload adhoora hai (${(buf.length / 1024 / 1024).toFixed(1)} / ${(totalBytes / 1024 / 1024).toFixed(1)} MB). Dobara try karo.` }, { status: 400 });
    if (createHash("sha256").update(buf).digest("hex") !== sha256)
      return NextResponse.json({ error: "File upload mein kharab ho gayi (checksum match nahi). Dobara try karo." }, { status: 400 });
    if (wantPdf && buf.subarray(0, 5).toString("latin1") !== "%PDF-")
      return NextResponse.json({ error: "Ye file asal PDF nahi lagti. Sahi PDF choose karo." }, { status: 400 });
    const storedPath = await uploadBookFile(storagePath, buf, contentType || (wantPdf ? "application/pdf" : "image/jpeg"));
    await db.collection(collection).doc(docId).set(
      { [docField]: storedPath, updatedAt: new Date().toISOString() }, { merge: true });
    await cleanup(uploadId);
    return NextResponse.json({ ok: true, path: storedPath });
  } catch (e) {
    await cleanup(uploadId);
    return NextResponse.json({ error: e instanceof Error ? e.message.slice(0, 300) : "Upload fail ho gaya. Dobara try karo." }, { status: 502 });
  }
}
