import { NextResponse } from "next/server";
import { getResourceBySlugOrId, readResourceToken } from "@/lib/resources";
import { downloadBookFile } from "@/lib/books-storage";
import { stampPdfOrOriginal } from "@/lib/pdf-watermark";
import { previewError } from "@/lib/preview-response";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
// Serves the full resource file as a WATERMARKED copy (2026-12-25): gated
// downloads carry the lead name/email from the signed token; direct free
// downloads carry the generic copyright. The stored original is untouched.
// Accepts id or slug. External-link resources: an https PDF is proxied and
// stamped when possible; anything else falls back to a redirect (noted in
// Admin > Resources help — upload the PDF to guarantee watermarking).
async function fetchExternalPdf(url: string): Promise<Buffer | null> {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1)/.test(u.hostname)) return null;
    const res = await fetch(u, { signal: AbortSignal.timeout(10000), redirect: "follow" });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 25 * 1024 * 1024) return null;
    return buf.subarray(0, 5).toString("latin1") === "%PDF-" ? buf : null;
  } catch { return null; }
}
export async function GET(req: Request) {
  const url = new URL(req.url); const id = url.searchParams.get("id") || ""; const token = url.searchParams.get("token") || "";
  const r = await getResourceBySlugOrId(id);
  if (!r || !r.published) return previewError(req, 404, "This resource could not be found. It may have been moved or unpublished.", "/resources", "Browse free resources");
  const recipient = r.gated ? readResourceToken(r.id, token) : null;
  if (r.gated && recipient === undefined) return previewError(req, 403, "This download link has expired or is invalid. Please submit the form again on the resource page to get a fresh link (valid for 1 hour).", `/resources/${r.slug || r.id}`, "Back to this resource");
  let buf = r.filePath ? await downloadBookFile(r.filePath).catch(() => null) : null;
  if (!buf && r.externalUrl) buf = await fetchExternalPdf(r.externalUrl);
  if (!buf) {
    if (r.externalUrl && !r.filePath) return NextResponse.redirect(r.externalUrl);
    return previewError(req, 404, "This file is not available yet. Please try again shortly.", "/resources", "Browse free resources");
  }
  const who = recipient ? [recipient.name, recipient.email ? `<${recipient.email}>` : ""].filter(Boolean).join(" ") : "";
  const isPdf = buf.subarray(0, 5).toString("latin1") === "%PDF-";
  const { buf: served, stamped } = isPdf
    ? await stampPdfOrOriginal(buf, { recipient: who || undefined })
    : { buf, stamped: false };
  if (isPdf && !stamped) console.error("resource watermark failed", r.id);
  const name = (r.title || "resource").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "resource";
  return new NextResponse(new Uint8Array(served), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${name}.pdf"`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
