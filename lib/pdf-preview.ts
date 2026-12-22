// Server-only PDF preview extraction.
//
// The free preview must NEVER expose the full book PDF. When the admin has
// not uploaded a separate preview PDF, we extract ONLY the first N pages
// (default 5) into a brand-new PDF document with pdf-lib and stream that.
// The extracted file physically contains no other pages, so there is
// nothing beyond the preview to download, inspect or reconstruct.
import { PDFDocument } from "pdf-lib";

const cache = new Map<string, { buf: Buffer; at: number }>();
const MAX_CACHE = 24;
const TTL = 30 * 60 * 1000;

export async function extractFirstPages(
  source: Buffer,
  pages: number,
  cacheKey: string,
): Promise<Buffer | null> {
  const count = Math.max(1, Math.min(50, Math.floor(pages) || 5));
  const key = `${cacheKey}:${count}:${source.length}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.buf;
  try {
    const src = await PDFDocument.load(source, { ignoreEncryption: false });
    const total = src.getPageCount();
    const take = Math.min(count, total);
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, Array.from({ length: take }, (_, i) => i));
    for (const page of copied) out.addPage(page);
    out.setTitle("Free preview");
    out.setAuthor("Abdullah Naveed");
    const buf = Buffer.from(await out.save());
    if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value as string);
    cache.set(key, { buf, at: Date.now() });
    return buf;
  } catch {
    // Encrypted/corrupt PDF: caller falls back to preview text / message.
    return null;
  }
}
