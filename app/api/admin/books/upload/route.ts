import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { adminDb, adminStorage, storageConfigured } from "@/lib/firebase-admin";
export const dynamic = "force-dynamic";
// Admin-only upload to private Storage paths: books/<id>/book.pdf etc.
export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "admin only" }, { status: 401 });
  if (!storageConfigured) return NextResponse.json({ error: "FIREBASE_STORAGE_BUCKET not set" }, { status: 503 });
  const fd = await req.formData().catch(() => null);
  const bookId = String(fd?.get("bookId") ?? "");
  const kind = String(fd?.get("kind") ?? "");
  const file = fd?.get("file");
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(bookId) || !(file instanceof File) || !["pdf", "previewPdf", "cover"].includes(kind))
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (kind !== "cover" && file.type !== "application/pdf") return NextResponse.json({ error: "PDF only" }, { status: 400 });
  if (kind === "cover" && !file.type.startsWith("image/")) return NextResponse.json({ error: "image only" }, { status: 400 });
  if (file.size > 60 * 1024 * 1024) return NextResponse.json({ error: "max 60MB" }, { status: 413 });
  const ext = kind === "cover" ? (file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg") : "pdf";
  const path = `books/${bookId}/${kind}.${ext}`;
  await adminStorage().bucket().file(path).save(Buffer.from(await file.arrayBuffer()), { contentType: file.type, resumable: false });
  const field = kind === "pdf" ? "pdfPath" : kind === "previewPdf" ? "previewPdfPath" : "coverPath";
  await adminDb().collection("books").doc(bookId).set({ [field]: path, updatedAt: new Date().toISOString() }, { merge: true });
  return NextResponse.json({ ok: true, path });
}
