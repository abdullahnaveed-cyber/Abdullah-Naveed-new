import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { BOOKS_STORAGE_SETUP_MESSAGE, booksStorageConfigured, uploadBookFile } from "@/lib/books-storage";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const admin = await getAdmin(); if (!admin) return NextResponse.json({ error: "admin only" }, { status: 401 });
  if (!booksStorageConfigured) return NextResponse.json({ error: BOOKS_STORAGE_SETUP_MESSAGE }, { status: 503 });
  const fd = await req.formData().catch(() => null);
  const id = String(fd?.get("id") ?? ""); const file = fd?.get("file");
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id) || !(file instanceof File)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (file.size > 3.5 * 1024 * 1024) return NextResponse.json({ error: "This is the old single-request upload — for a large file, upload from the admin form, which uses chunked upload (up to 10 MB in test mode)." }, { status: 413 });
  try {
    const path = await uploadBookFile(`resources/${id}/file.pdf`, Buffer.from(await file.arrayBuffer()), file.type || "application/pdf");
    await adminDb().collection("resources").doc(id).set({ filePath: path, updatedAt: new Date().toISOString() }, { merge: true });
    return NextResponse.json({ ok: true, path });
  } catch (e) { return NextResponse.json({ error: e instanceof Error ? e.message : "upload failed" }, { status: 502 }); }
}
