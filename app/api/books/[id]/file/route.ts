import { NextResponse } from "next/server";
import { currentReader, downloadBookFile, getBook, hasBookAccess, listAccess } from "@/lib/books";
export const dynamic = "force-dynamic";
// Streams the full PDF only to a signed-in reader with an assignment for
// this book. Inline disposition + no-store; no public URL ever exists.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [reader, book] = await Promise.all([currentReader(), getBook(id)]);
  if (!reader) return NextResponse.json({ error: "login required" }, { status: 401 });
  if (!book?.published || !book.pdfPath) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!hasBookAccess(await listAccess(), reader.id, book.id))
    return NextResponse.json({ error: "not assigned" }, { status: 403 });
  const buf = await downloadBookFile(book.pdfPath);
  if (!buf) return NextResponse.json({ error: "file unavailable" }, { status: 404 });
  return new NextResponse(new Uint8Array(buf), { headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": "inline",
    "Cache-Control": "private, no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
  } });
}
