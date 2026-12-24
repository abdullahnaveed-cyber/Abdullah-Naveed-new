import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { BOOKS_STORAGE_SETUP_MESSAGE, booksStorageConfigured, uploadBookFile } from "@/lib/books-storage";
export const dynamic = "force-dynamic";
// Admin-only upload to private book storage (Supabase free tier by default):
// books/<id>/pdf.pdf etc. No Firebase Blaze billing required.
export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "admin only" }, { status: 401 });
  if (!booksStorageConfigured) return NextResponse.json({ error: BOOKS_STORAGE_SETUP_MESSAGE }, { status: 503 });
  const fd = await req.formData().catch(() => null);
  const bookId = String(fd?.get("bookId") ?? "");
  const kind = String(fd?.get("kind") ?? "");
  const file = fd?.get("file");
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(bookId) || !(file instanceof File) || !["pdf", "previewPdf", "cover"].includes(kind))
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (kind !== "cover" && file.type !== "application/pdf") return NextResponse.json({ error: "PDF only" }, { status: 400 });
  if (kind === "cover" && !file.type.startsWith("image/")) return NextResponse.json({ error: "image only" }, { status: 400 });
  if (file.size > 3.5 * 1024 * 1024) return NextResponse.json({ error: "This is the old single-request upload — for a large file, upload from the admin form, which uses chunked upload (up to 10 MB in test mode)." }, { status: 413 });
  const ext = kind === "cover" ? (file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg") : "pdf";
  const path = `books/${bookId}/${kind}.${ext}`;
  let storedPath: string;
  try {
    storedPath = await uploadBookFile(path, Buffer.from(await file.arrayBuffer()), file.type);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "upload failed" }, { status: 502 });
  }
  const field = kind === "pdf" ? "pdfPath" : kind === "previewPdf" ? "previewPdfPath" : "coverPath";
  await adminDb().collection("books").doc(bookId).set({ [field]: storedPath, updatedAt: new Date().toISOString() }, { merge: true });
  return NextResponse.json({ ok: true, path: storedPath });
}
