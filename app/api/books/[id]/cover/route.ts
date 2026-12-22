import { NextResponse } from "next/server";
import { downloadBookFile, getBook } from "@/lib/books";
export const dynamic = "force-dynamic";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book?.published || !book.coverPath) return NextResponse.json({ error: "no cover" }, { status: 404 });
  const buf = await downloadBookFile(book.coverPath);
  if (!buf) return NextResponse.json({ error: "file unavailable" }, { status: 404 });
  const ext = book.coverPath.split(".").pop()?.toLowerCase();
  const type = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=3600" } });
}
