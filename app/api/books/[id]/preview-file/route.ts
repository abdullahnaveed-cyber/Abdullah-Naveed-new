import { NextResponse } from "next/server";
import { downloadBookFile, getBook } from "@/lib/books";
import { extractFirstPages } from "@/lib/pdf-preview";
import { stampPdfOrOriginal } from "@/lib/pdf-watermark";
import { previewError } from "@/lib/preview-response";
export const dynamic = "force-dynamic";
// Public free preview, watermarked "© Abdullah Naveed · Free preview" on
// every page of the served copy (2026-12-25). Accepts book id or slug.
//  1. Separate preview PDF uploaded -> stamp + stream it.
//  2. Otherwise -> extract ONLY the first previewPages pages (default 5)
//     from the full PDF, stamp, and stream that.
// The full book file is never exposed here. Failures show a clear English
// page in a new tab instead of a bare JSON 404 ("Page not found").
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book?.published) return previewError(req, 404, "This book could not be found. It may have been moved or unpublished.", "/books", "Browse books");
  const headers = {
    "Content-Type": "application/pdf",
    "Content-Disposition": `inline; filename="preview-${book.slug || book.id}.pdf"`,
    "Cache-Control": "private, no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
  };
  let preview: Buffer | null = null;
  if (book.previewPdfPath) preview = await downloadBookFile(book.previewPdfPath).catch(() => null);
  if (!preview && book.pdfPath) {
    const full = await downloadBookFile(book.pdfPath).catch(() => null);
    if (full) preview = await extractFirstPages(full, book.previewPages || 5, `${book.id}:${book.pdfPath}`);
  }
  if (!preview) return previewError(req, 404, "The free preview for this book is not available yet. Please check back shortly.", `/books/${book.slug || book.id}`, "Back to this book");
  const { buf: stamped } = await stampPdfOrOriginal(preview, { label: "Free preview" });
  return new NextResponse(new Uint8Array(stamped), { headers });
}
