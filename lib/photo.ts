// Site photos can be legacy data URLs, external links or the versioned media URL
// produced by persistImage(). Keep the validator independent of Firebase.
const MEDIA = /^\/media\/(heroImage|storyImage|logoImage|footerLogoImage|faviconImage|step1Image|step2Image|step3Image)(?:\?v=\d+)?$/;
const DATA = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

export function photoSrc(value?: string): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (MEDIA.test(v) || DATA.test(v)) return v;
  try {
    const u = new URL(v);
    return (u.protocol === "https:" || u.protocol === "http:") && !u.username && !u.password ? u.href : null;
  } catch { return null; }
}
