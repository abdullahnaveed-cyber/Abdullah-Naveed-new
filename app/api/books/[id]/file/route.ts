import { NextResponse } from "next/server";
import { currentReader, downloadBookFile, getBook, hasBookAccess, listAccess } from "@/lib/books";
import { stampPdfOrOriginal } from "@/lib/pdf-watermark";
import { previewError } from "@/lib/preview-response";
export const dynamic = "force-dynamic";
// Streams the full PDF only to a signed-in reader with an assignment for
// this book, as a copy watermarked server-side on every page with
// "© Abdullah Naveed · Licensed to <reader name> — do not share"
// (2026-12-25; the reader overlay watermark remains as a second layer).
// Inline disposition + no-store; no public URL ever exists. The stored
// original is never modified. Screenshots cannot be blocked by any
// website — the named watermark is the traceable protection.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [reader, book] = await Promise.all([currentReader(), getBook(id)]);
  if (!reader) return previewError(req, 401, "Please sign in with your reader login to read this book.", "/books/login", "Reader sign in");
  if (!book?.published || !book.pdfPath) return previewError(req, 404, "This book could not be found.", "/books", "Browse books");
  if (!hasBookAccess(await listAccess(), reader.id, book.id))
    return previewError(req, 403, "This book is not assigned to your reader account yet.", `/books/${book.slug || book.id}`, "Back to this book");
  const buf = await downloadBookFile(book.pdfPath).catch(() => null);
  if (!buf) return previewError(req, 404, "The book file is not available yet. Please try again shortly.", "/books/my", "My books");
  const { buf: served, stamped } = await stampPdfOrOriginal(buf, { recipient: reader.name });
  if (!stamped) console.error("book watermark failed", book.id);
  return new NextResponse(new Uint8Array(served), { headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": `inline; filename="${book.slug || book.id}.pdf"`,
    "Cache-Control": "private, no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
  } });
}
