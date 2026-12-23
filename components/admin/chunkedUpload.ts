// Client-side chunked upload for admin files (books / resources).
//
// Why: a single request carrying a whole PDF hits two hard limits —
// Next.js Server Actions bodySizeLimit (was 3mb) and Vercel's ~4.5 MB
// serverless request-body platform limit. A 5-8 MB test-mode book PDF
// therefore crashed Save book into the generic error boundary.
// Splitting the file into 1.5 MB slices, each its own request, keeps every
// request far below both limits; the server reassembles and verifies a
// SHA-256 before storing. Test-mode 8 MB and Supabase 60 MB both work.
export const UPLOAD_CHUNK_BYTES = 1536 * 1024; // 1.5 MB per request

export type ChunkedTarget =
  | { target: "book"; bookId: string; kind: "pdf" | "previewPdf" | "cover" }
  | { target: "resource"; resourceId: string };

async function sha256Hex(file: File): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function uploadFileChunked(
  file: File,
  target: ChunkedTarget,
  onProgress?: (percent: number) => void,
): Promise<void> {
  const uploadId = crypto.randomUUID().replace(/-/g, "");
  const totalChunks = Math.max(1, Math.ceil(file.size / UPLOAD_CHUNK_BYTES));
  const sha256 = await sha256Hex(file);
  for (let i = 0; i < totalChunks; i++) {
    const slice = file.slice(i * UPLOAD_CHUNK_BYTES, Math.min((i + 1) * UPLOAD_CHUNK_BYTES, file.size));
    const res = await fetch("/api/admin/chunked-upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        "x-upload-id": uploadId,
        "x-chunk-index": String(i),
        "x-total-chunks": String(totalChunks),
        "x-total-bytes": String(file.size),
      },
      body: slice,
    }).catch(() => null);
    if (!res?.ok) {
      const data = await res?.json().catch(() => ({}));
      throw new Error(data?.error || `Upload ka hissa ${i + 1}/${totalChunks} fail ho gaya (${res?.status ?? "network"}). Dobara try karo.`);
    }
    onProgress?.(Math.round(((i + 1) / totalChunks) * 90));
  }
  const res = await fetch("/api/admin/chunked-upload/finalize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      uploadId, totalChunks, totalBytes: file.size, sha256,
      fileName: file.name, contentType: file.type, ...target,
    }),
  }).catch(() => null);
  const data = await res?.json().catch(() => ({}));
  if (!res?.ok) throw new Error(data?.error || `Upload finalize fail ho gaya (${res?.status ?? "network"}). Dobara try karo.`);
  onProgress?.(100);
}
