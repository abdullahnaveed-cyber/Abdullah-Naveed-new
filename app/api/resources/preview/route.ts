import { NextResponse } from "next/server";
import { getResourceBySlugOrId } from "@/lib/resources";
import { downloadBookFile } from "@/lib/books-storage";
import { extractFirstPages } from "@/lib/pdf-preview";
import { stampPdfOrOriginal } from "@/lib/pdf-watermark";
import { previewError } from "@/lib/preview-response";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Free preview: physically only the first N pages (extracted server-side with
// pdf-lib, same as books), watermarked "© Abdullah Naveed · Free preview".
// The full gated file is never streamed here. Accepts id or slug, so
// "Open preview in new tab" works from slug detail pages too; failures show
// a clear English page instead of a bare JSON 404 ("Page not found").
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") || "";
  const r = await getResourceBySlugOrId(id);
  if (!r || !r.published) return previewError(req, 404, "This resource could not be found. It may have been moved or unpublished.", "/resources", "Browse free resources");
  if (!r.previewEnabled) return previewError(req, 403, "The free preview is turned off for this resource. You can still download it from the resource page.", `/resources/${r.slug || r.id}`, "Back to this resource");
  if (!r.filePath) return previewError(req, 404, "The preview file has not been uploaded yet. Please check back shortly.", `/resources/${r.slug || r.id}`, "Back to this resource");
  const buf = await downloadBookFile(r.filePath).catch(() => null);
  if (!buf) return previewError(req, 404, "The preview file is not available yet. Please check back shortly.", `/resources/${r.slug || r.id}`, "Back to this resource");
  const preview = await extractFirstPages(buf, r.previewPages, `resource:${r.id}`);
  if (!preview) return previewError(req, 422, "The preview could not be prepared from this PDF. You can still download the full file from the resource page.", `/resources/${r.slug || r.id}`, "Back to this resource");
  const { buf: stamped } = await stampPdfOrOriginal(preview, { label: "Free preview" });
  return new NextResponse(new Uint8Array(stamped), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="preview-${r.slug || r.id}.pdf"`,
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
