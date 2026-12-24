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
  if (!body) return NextResponse.json({ error: "Invalid upload request. Please try again." }, { status: 400 });
  const uploadId = String(body.uploadId ?? "");
  const totalBytes = Number(body.totalBytes);
  const sha256 = String(body.sha256 ?? "");
  const fileName = String(body.fileName ?? "");
  const contentType = String(body.contentType ?? "");
  const target = String(body.target ?? "");
  if (!/^[a-f0-9]{32}$/.test(uploadId) || !Number.isFinite(totalBytes) || totalBytes <= 0 || !/^[a-f0-9]{64}$/.test(sha256))
    return NextResponse.json({ error: "Invalid upload request. Refresh the page and try again." }, { status: 400 });
  const cap = booksStorageTestMode ? BOOKS_TEST_MODE_MAX_BYTES : MAX_FILE_BYTES;
  if (totalBytes > cap) {
    await cleanup(uploadId);
    return NextResponse.json({ error: booksStorageTestMode
      ? `Test mode allows a maximum of 10 MB per file (this file is ${(totalBytes / 1024 / 1024).toFixed(1)} MB). Use a smaller test PDF, or set up Supabase for large books.`
      : `The file can be a maximum of 60 MB (this one is ${(totalBytes / 1024 / 1024).toFixed(1)} MB).` }, { status: 413 });
  }

  // Resolve target path + doc field, validating ids/kinds server-side.
  let storagePath = "", collection = "", docId = "", docField = "", wantPdf = true;
  if (target === "book") {
    const bookId = String(body.bookId ?? ""), kind = String(body.kind ?? "");
    if (!ID_RE.test(bookId) || !["pdf", "previewPdf", "cover"].includes(kind))
      return NextResponse.json({ error: "Invalid book or file type." }, { status: 400 });
    wantPdf = kind !== "cover";
    const ext = kind === "cover" ? (fileName.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg") : "pdf";
    storagePath = `books/${bookId}/${kind}.${ext}`;
    collection = "books"; docId = bookId;
    docField = kind === "pdf" ? "pdfPath" : kind === "previewPdf" ? "previewPdfPath" : "coverPath";
  } else if (target === "resource") {
    const resourceId = String(body.resourceId ?? "");
    if (!ID_RE.test(resourceId)) return NextResponse.json({ error: "Invalid resource." }, { status: 400 });
    storagePath = `resources/${resourceId}/file.pdf`;
    collection = "resources"; docId = resourceId; docField = "filePath";
  } else {
    return NextResponse.json({ error: "Invalid upload target." }, { status: 400 });
  }
  if (wantPdf && contentType && contentType !== "application/pdf" && !fileName.toLowerCase().endsWith(".pdf"))
    return NextResponse.json({ error: "Only a PDF file can be uploaded." }, { status: 400 });
  if (!wantPdf && contentType && !contentType.startsWith("image/"))
    return NextResponse.json({ error: "The cover must be an image (JPG/PNG/WebP)." }, { status: 400 });

  try {
    const db = adminDb();
    const snap = await db.collection("uploadChunks").doc(uploadId).collection("chunks").orderBy("index").get();
    if (snap.empty) return NextResponse.json({ error: "The uploaded parts were not found. Choose the file again and press Save." }, { status: 400 });
    const buf = joinChunks(snap.docs.map((d) => Buffer.from(String(d.data().data ?? ""), "base64")));
    if (buf.length !== totalBytes)
      return NextResponse.json({ error: `The upload is incomplete (${(buf.length / 1024 / 1024).toFixed(1)} / ${(totalBytes / 1024 / 1024).toFixed(1)} MB). Please try again.` }, { status: 400 });
    if (createHash("sha256").update(buf).digest("hex") !== sha256)
      return NextResponse.json({ error: "The file was corrupted during upload (checksum mismatch). Please try again." }, { status: 400 });
    if (wantPdf && buf.subarray(0, 5).toString("latin1") !== "%PDF-")
      return NextResponse.json({ error: "This file does not look like a real PDF. Choose a valid PDF." }, { status: 400 });
    const storedPath = await uploadBookFile(storagePath, buf, contentType || (wantPdf ? "application/pdf" : "image/jpeg"));
    await db.collection(collection).doc(docId).set(
      { [docField]: storedPath, updatedAt: new Date().toISOString() }, { merge: true });
    await cleanup(uploadId);
    return NextResponse.json({ ok: true, path: storedPath });
  } catch (e) {
    await cleanup(uploadId);
    return NextResponse.json({ error: e instanceof Error ? e.message.slice(0, 300) : "Upload failed. Please try again." }, { status: 502 });
  }
}
