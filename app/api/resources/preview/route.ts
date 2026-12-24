import { NextResponse } from "next/server";
import { getResource } from "@/lib/resources";
import { downloadBookFile } from "@/lib/books-storage";
import { extractFirstPages } from "@/lib/pdf-preview";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Free preview: physically only the first N pages (extracted server-side with
// pdf-lib, same as books). The full gated file is never streamed here.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") || "";
  const r = await getResource(id);
  if (!r || !r.published) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!r.previewEnabled) return NextResponse.json({ error: "Preview is off for this resource." }, { status: 403 });
  if (!r.filePath) return NextResponse.json({ error: "Preview will be added shortly." }, { status: 404 });
  const buf = await downloadBookFile(r.filePath).catch(() => null);
  if (!buf) return NextResponse.json({ error: "Preview file not available yet." }, { status: 404 });
  const preview = await extractFirstPages(buf, r.previewPages, `resource:${r.id}`);
  if (!preview) return NextResponse.json({ error: "Preview could not be prepared from this PDF." }, { status: 422 });
  return new NextResponse(new Uint8Array(preview), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="preview-${r.slug || r.id}.pdf"`,
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
