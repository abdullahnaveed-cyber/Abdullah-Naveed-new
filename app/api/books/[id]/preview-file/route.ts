import { NextResponse } from "next/server";
import { downloadBookFile, getBook } from "@/lib/books";
import { extractFirstPages } from "@/lib/pdf-preview";
export const dynamic = "force-dynamic";
// Public free preview. Root-cause fix (2026-12-23): previously this only
// worked when the admin had uploaded a SEPARATE preview PDF, so books with
// only the full PDF uploaded showed no preview at all. Now:
//  1. Separate preview PDF uploaded -> stream it (admin-chosen free pages).
//  2. Otherwise -> extract ONLY the first previewPages pages (default 5)
//     from the full PDF into a new PDF server-side and stream that.
// The full book file is never exposed here.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book?.published) return NextResponse.json({ error: "no preview" }, { status: 404 });
  const headers = {
    "Content-Type": "application/pdf",
    "Content-Disposition": "inline",
    "Cache-Control": "private, no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
  };
  if (book.previewPdfPath) {
    const buf = await downloadBookFile(book.previewPdfPath);
    if (buf) return new NextResponse(new Uint8Array(buf), { headers });
  }
  if (book.pdfPath) {
    const full = await downloadBookFile(book.pdfPath);
    if (full) {
      const preview = await extractFirstPages(full, book.previewPages || 5, `${book.id}:${book.pdfPath}`);
      if (preview) return new NextResponse(new Uint8Array(preview), { headers });
    }
  }
  return NextResponse.json({ error: "preview unavailable" }, { status: 404 });
}
