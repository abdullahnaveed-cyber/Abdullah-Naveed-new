import { NextResponse } from "next/server";
import { getResource, validResourceToken } from "@/lib/resources";
import { downloadBookFile } from "@/lib/books-storage";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const url = new URL(req.url); const id = url.searchParams.get("id") || ""; const token = url.searchParams.get("token") || "";
  const r = await getResource(id);
  if (!r || !r.published) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (r.gated && !validResourceToken(id, token)) return NextResponse.json({ error: "Please request the download from the resources page." }, { status: 403 });
  if (r.externalUrl && !r.filePath) return NextResponse.redirect(r.externalUrl);
  const buf = r.filePath ? await downloadBookFile(r.filePath) : null;
  if (!buf) return NextResponse.json({ error: "File not available yet." }, { status: 404 });
  const name = (r.title || "resource").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "resource";
  return new NextResponse(new Uint8Array(buf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${name}.pdf"`, "Cache-Control": "private, no-store" } });
}
