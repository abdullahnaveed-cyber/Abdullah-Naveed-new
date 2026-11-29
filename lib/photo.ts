// Uploaded pictures are stored as data URLs; plain links are allowed too.
export function photoSrc(v?: string): string | null {
  if (!v) return null;
  return v.startsWith("data:") || v.startsWith("http") ? v : null;
}
