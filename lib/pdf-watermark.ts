// Server-only PDF watermarking (2026-12-25 feedback).
//
// Every PDF copy that leaves the server — book free preview, licensed book
// reader file, resource free preview, gated/free resource download and the
// homepage Starter Guide (a resource) — is stamped here with pdf-lib before
// it is streamed or emailed. The ORIGINAL stored file is never modified;
// only the served copy carries the stamp, on every page:
//   - a diagonal centre watermark, and
//   - a footer line naming the recipient when known (lead name/email for
//     resources, reader name for books; generic copyright for anonymous
//     previews).
// Honest limit: a watermark deters and traces sharing, but no website can
// block screenshots or screen recording.
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

export type WatermarkOptions = {
  /** Recipient name and/or email, when known. */
  recipient?: string;
  /** e.g. "Free preview" or "Licensed copy". */
  label?: string;
};

const clean = (v: string) =>
  v.replace(/[^\x20-\x7E©·—–]/g, "").replace(/\s+/g, " ").trim().slice(0, 110);

export function watermarkText(opts: WatermarkOptions = {}): string {
  const who = clean(opts.recipient ?? "");
  const label = clean(opts.label ?? "");
  return ["© Abdullah Naveed", label, who ? `Licensed to ${who}` : "", "do not share"]
    .filter(Boolean)
    .join(" · ");
}

/** Stamp every page of a PDF copy. Returns null if the PDF cannot be parsed. */
export async function stampPdfWatermark(
  source: Buffer,
  opts: WatermarkOptions = {},
): Promise<Buffer | null> {
  try {
    const doc = await PDFDocument.load(source, { ignoreEncryption: false });
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const text = watermarkText(opts);
    const diagonal = "© Abdullah Naveed";
    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();
      // Diagonal centre watermark (repeated above/below centre on tall pages).
      const size = Math.max(20, Math.min(44, width / 13));
      const tw = font.widthOfTextAtSize(diagonal, size);
      for (const yFrac of [0.72, 0.5, 0.28]) {
        page.drawText(diagonal, {
          x: width / 2 - tw / 2,
          y: height * yFrac,
          size,
          font,
          color: rgb(0.45, 0.36, 0.1),
          opacity: 0.16,
          rotate: degrees(32),
        });
      }
      // Footer line on every page, sized to fit the page width.
      let footerSize = 8.5;
      while (footerSize > 5 && font.widthOfTextAtSize(text, footerSize) > width - 36) footerSize -= 0.5;
      const fw = font.widthOfTextAtSize(text, footerSize);
      page.drawText(text, {
        x: Math.max(12, width / 2 - fw / 2),
        y: 14,
        size: footerSize,
        font,
        color: rgb(0.35, 0.28, 0.08),
        opacity: 0.85,
      });
    }
    doc.setAuthor("Abdullah Naveed");
    return Buffer.from(await doc.save());
  } catch {
    return null;
  }
}

/**
 * Stamp if possible; otherwise return the original bytes so a download the
 * visitor was promised never hard-fails because of stamping. Callers log.
 */
export async function stampPdfOrOriginal(
  source: Buffer,
  opts: WatermarkOptions = {},
): Promise<{ buf: Buffer; stamped: boolean }> {
  const stamped = await stampPdfWatermark(source, opts);
  return stamped ? { buf: stamped, stamped: true } : { buf: source, stamped: false };
}
