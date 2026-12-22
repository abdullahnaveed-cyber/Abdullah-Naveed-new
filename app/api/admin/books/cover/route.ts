import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { downloadBookFile, getBook } from "@/lib/books";
export const dynamic = "force-dynamic";
// Admin-only cover thumbnail (works for draft books too; the public cover
// route only serves published books).
export async function GET(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const book = await getBook(id);
  if (!book?.coverPath) return NextResponse.json({ error: "no cover" }, { status: 404 });
  const buf = await downloadBookFile(book.coverPath);
  if (!buf) return NextResponse.json({ error: "file unavailable" }, { status: 404 });
  const ext = book.coverPath.split(".").pop()?.toLowerCase();
  const type = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": type, "Cache-Control": "private, max-age=3600" } });
}
