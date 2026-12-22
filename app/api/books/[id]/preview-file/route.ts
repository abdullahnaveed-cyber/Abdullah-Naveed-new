import { NextResponse } from "next/server";
import { downloadBookFile, getBook } from "@/lib/books";
export const dynamic = "force-dynamic";
// Public preview: streams ONLY the separate preview PDF the admin uploaded
// (free pages/prompts). The full book file is never exposed here.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book?.published || !book.previewPdfPath) return NextResponse.json({ error: "no preview" }, { status: 404 });
  const buf = await downloadBookFile(book.previewPdfPath);
  if (!buf) return NextResponse.json({ error: "file unavailable" }, { status: 404 });
  return new NextResponse(new Uint8Array(buf), { headers: {
    "Content-Type": "application/pdf", "Content-Disposition": "inline",
    "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff",
  } });
}
