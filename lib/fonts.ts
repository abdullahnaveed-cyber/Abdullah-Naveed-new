// Any Google Font can be used from the admin. We check it exists before loading it.
const NAME = /^[A-Za-z0-9 ]{2,50}$/;
export const FONT_NAME_RE = NAME;

export const POPULAR_FONTS = [
  "Instrument Sans", "Inter", "Poppins", "DM Sans", "Roboto", "Open Sans", "Montserrat", "Lato", "Nunito", "Raleway",
  "Work Sans", "Manrope", "Outfit", "Plus Jakarta Sans", "Space Grotesk", "Sora", "Urbanist", "Rubik", "Mulish", "Barlow",
  "Playfair Display", "Merriweather", "Lora", "Cormorant Garamond", "DM Serif Display", "Bebas Neue", "Oswald", "Anton",
  "Archivo Black", "Pixelify Sans", "Press Start 2P", "VT323", "Syne", "Unbounded", "Bricolage Grotesque", "Fraunces",
];

// Returns the Google Fonts stylesheet URL, or null if the name is empty/unknown.
export async function googleFontHref(name: string): Promise<string | null> {
  const n = name.trim();
  if (!NAME.test(n)) return null;
  const fam = encodeURIComponent(n).replace(/%20/g, "+");
  for (const spec of [":wght@400;500;600;700", ""]) {
    const url = `https://fonts.googleapis.com/css2?family=${fam}${spec}&display=swap`;
    try {
      const r = await fetch(url, { next: { revalidate: 86400 } });
      if (r.ok) return url;
    } catch {}
  }
  return null;
}

export function hashStr(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
