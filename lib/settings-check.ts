import { SETTINGS_LABELS, type SettingsKey } from "./settings";
import { FONT_OPTIONS } from "./theme";
import { googleMapEmbed } from "./contact-map";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9 ()-]{7,25}$/;
const HTTPS = /^https:\/\/\S+$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const IMAGE = /^data:image\/(jpeg|png|webp);base64,/;
const MEDIA = /^\/media\/(heroImage|storyImage|logoImage|footerLogoImage|faviconImage|step1Image|step2Image|step3Image)\?v=\d+$/; // an already-saved picture // an already-saved picture
const LINK_KEYS = ["whatsapp", "instagram", "linkedin", "youtube", "facebook"];
const LONG_KEYS = ["aboutLead", "aboutRest", "heroRoles", "consultingIntro", "trainingIntro", "workIntro", "step1Text", "step2Text", "step3Text"];
const COLOR_KEYS = ["colorBrand", "colorBrandDark", "colorNavy", "colorInk", "colorPage"];

// Returns an error message, or null when the value is fine. Empty is allowed (it hides the item).
export function checkSetting(k: SettingsKey, v: string): string | null {
  if (k.startsWith("copy_")) return v.length > 500 ? "Text is too long (max 500 characters)." : null;
  if (k === "contactMapEmbed") return !v || googleMapEmbed(v) ? null : "Paste the Google Maps Share > Embed a map iframe code or its HTTPS embed URL (max 6000 characters).";
  if (k === "heroImage") {
    if (v && !IMAGE.test(v) && !MEDIA.test(v)) return "Hero photo must be a JPG, PNG or WebP image.";
    if (v.length > 700_000) return "Hero photo is too large. Please use a smaller picture.";
    return null;
  }
  if (k === "storyImage") {
    if (v && !IMAGE.test(v) && !MEDIA.test(v)) return "Story photo must be a JPG, PNG or WebP image.";
    if (v.length > 700_000) return "Story photo is too large. Please use a smaller picture.";
    return null;
  }
  if (k === "logoImage" || k === "footerLogoImage") {
    if (v && !IMAGE.test(v) && !MEDIA.test(v)) return "Logo must be a JPG, PNG or WebP image.";
    if (v.length > 300_000) return "Logo is too large. Please use a smaller picture.";
    return null;
  }
  if (k === "faviconImage") {
    if (v && !IMAGE.test(v) && !MEDIA.test(v)) return "Browser icon must be a PNG, JPG or WebP image.";
    if (v.length > 100_000) return "Browser icon is too large. Please use a smaller picture.";
    return null;
  }
  if (k === "step1Image" || k === "step2Image" || k === "step3Image") {
    if (v && !IMAGE.test(v) && !MEDIA.test(v)) return "Step image must be a JPG, PNG or WebP image.";
    if (v.length > 450_000) return "Step image is too large. Please use a smaller picture.";
    return null;
  }
  if (k === "fontChoice") return FONT_OPTIONS.some((f) => f.value === v) ? null : "Please choose a font from the list.";
  if (COLOR_KEYS.includes(k)) return HEX.test(v) ? null : `${SETTINGS_LABELS[k]} must be a colour.`;
  if (k === "gtmId") return !v || /^GTM-[A-Z0-9]{4,12}$/.test(v) ? null : "Tag Manager ID looks like GTM-XXXXXXX.";
  if (k === "ga4Id") return !v || /^G-[A-Z0-9]{6,12}$/.test(v) ? null : "Analytics ID looks like G-XXXXXXXXXX.";
  if (k === "metaPixelId") return !v || /^\d{8,20}$/.test(v) ? null : "Meta Pixel ID must be numbers only.";
  if (k === "googleVerification" || k === "metaVerification") return !v || /^[A-Za-z0-9_-]{8,120}$/.test(v) ? null : "Verification code has letters, numbers, - or _ only.";
  if (k === "heroZoom" || k === "heroPosX" || k === "heroPosY") {
    if (!v) return null;
    const [lo, hi] = k === "heroZoom" ? [50, 200] : [0, 100];
    const n = Number(v);
    return Number.isFinite(n) && n >= lo && n <= hi ? null : `${SETTINGS_LABELS[k]} must be a number from ${lo} to ${hi}.`;
  }
  if (k === "pageWidth" || k === "sideSpaceMobile" || k === "sideSpaceDesktop" || k === "sectionScale" || k === "gapScale") {
    if (!v) return null;
    const [lo, hi] = k === "pageWidth" ? [960, 1600] : k === "sideSpaceMobile" ? [8, 48] : k === "sideSpaceDesktop" ? [8, 120] : [40, 200];
    const n = Number(v);
    return Number.isFinite(n) && n >= lo && n <= hi ? null : `${SETTINGS_LABELS[k]} must be a number from ${lo} to ${hi}.`;
  }
  if (k === "sectionPad" || k === "sectionGap") {
    if (!v) return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 && n <= 120 ? null : "Spacing must be a number from 0 to 120.";
  }
  if (k === "logoHeight" || k === "footerLogoHeight") {
    if (!v) return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 20 && n <= 80 ? null : "Logo height must be a number from 20 to 80.";
  }
  if (k === "guideSpacing") return ["small", "medium", "large"].includes(v) ? null : "Choose small, medium or large.";
  if (k === "privacyText" || k === "termsText") return v.length > 20000 ? "Too long (max 20000 characters)." : null;
  if (k === "storyText") return v.length > 4000 ? "My story is too long (max 4000 characters)." : null;
  if (!v) return null;
  if (v.length > (LONG_KEYS.includes(k) ? 500 : 300)) return `${SETTINGS_LABELS[k]} is too long.`;
  if (k === "email" && !EMAIL.test(v)) return "Email address doesn't look right.";
  if (k === "phone" && !PHONE.test(v)) return "Phone can only have numbers, spaces, + ( ) and -.";
  if (LINK_KEYS.includes(k) && !HTTPS.test(v)) return `${SETTINGS_LABELS[k]} must start with https://`;
  return null;
}
