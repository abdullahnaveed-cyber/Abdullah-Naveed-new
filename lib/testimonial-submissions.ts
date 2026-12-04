import {testimonialVideo} from './testimonial-video';
// Public submission validation and an explicit publication allowlist.
export const MAX_TESTIMONIAL_TEXT_BODY = 8192;
export const MAX_TESTIMONIAL_IMAGE = 150_000;
export const MAX_TESTIMONIAL_BODY = MAX_TESTIMONIAL_TEXT_BODY + MAX_TESTIMONIAL_IMAGE + 128;
// The browser re-encodes uploaded photos to small JPEGs. Only bounded JPEG data URLs
// with a canonical base64 representation and valid frame dimensions are accepted.
export function validTestimonialImage(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > MAX_TESTIMONIAL_IMAGE || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) return false;
  const encoded = value.slice('data:image/jpeg;base64,'.length);
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.toString('base64') !== encoded || bytes.length < 12 || bytes[0] !== 255 || bytes[1] !== 216 || bytes[bytes.length-2] !== 255 || bytes[bytes.length-1] !== 217) return false;
  let frame = false;
  for (let i = 2; i < bytes.length - 2;) {
    if (bytes[i++] !== 255) return false;
    while (i < bytes.length && bytes[i] === 255) i++;
    const marker = bytes[i++];
    if (i + 2 > bytes.length) return false;
    const length = bytes.readUInt16BE(i);
    if (length < 2 || i + length > bytes.length - 2) return false;
    // Reject EXIF/XMP, comments, and other arbitrary application metadata. JFIF and ICC are allowed.
    if (marker === 0xfe || (marker >= 0xe1 && marker <= 0xef && marker !== 0xe2)) return false;
    if (marker === 0xc0 || marker === 0xc2) {
      if (frame || length < 8 || bytes[i+2] !== 8) return false;
      const height = bytes.readUInt16BE(i+3), width = bytes.readUInt16BE(i+5);
      if (!width || !height || width > 512 || height > 512) return false;
      frame = true;
    }
    if (marker === 0xda) return frame && length >= 6 && i + length < bytes.length - 2;
    i += length;
  }
  return false;
}
export type Submission = { name: string; email: string; role: string; audience: 'student' | 'client'; quote: string; rating: number; consent: true; image?: string; photoPrivate?: boolean; reviewEmail?: true; videoUrl?:string; videoConsent?:true };
export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn';
export function parseSubmission(value: unknown): Submission | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const x = value as Record<string, unknown>;
  const text = (v: unknown) => typeof v === 'string' ? v.trim() : '';
  const name = text(x.name), email = text(x.email).toLowerCase(), role = text(x.role), quote = text(x.quote);
  if (name.length < 2 || name.length > 80 || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || role.length > 80 || quote.length < 10 || quote.length > 800 || (x.audience !== 'student' && x.audience !== 'client') || typeof x.rating !== 'number' || !Number.isInteger(x.rating) || x.rating < 1 || x.rating > 5 || x.consent !== true) return null;
  if (x.photoPrivate !== undefined && typeof x.photoPrivate !== 'boolean') return null;
  if (x.reviewEmail !== undefined && typeof x.reviewEmail !== 'boolean') return null;
  const image = x.image;
  let videoUrl:string|undefined;
  if(x.videoUrl!==undefined&&x.videoUrl!==''){if(typeof x.videoUrl!=='string'||x.videoUrl.length>500||x.videoConsent!==true)return null;const video=testimonialVideo(x.videoUrl);if(!video||!(['youtube','vimeo'].includes(video.kind)))return null;videoUrl=video.src;}
  if (image !== undefined && image !== '' && !validTestimonialImage(image)) return null;
  return { name, email, role, quote, audience: x.audience, rating: x.rating, consent: true, ...(videoUrl?{videoUrl,videoConsent:true as const}:{}), ...(x.reviewEmail === true ? {reviewEmail:true as const} : {}), ...(typeof image === 'string' && image ? {image, ...(x.photoPrivate === true ? {photoPrivate:true} : {})} : {}) };
}
export function publicationFields(data: Submission) {
  return { name: data.name, role: data.role, quote: data.quote, audience: data.audience, rating: data.rating, ...(data.image && data.photoPrivate !== true ? {image: data.image} : {}), ...(data.videoConsent===true&&data.videoUrl?{videoUrl:data.videoUrl}:{}), hidden: false, order: 0 };
}
// Check both a per-email quota and an installation-wide hourly quota in a transaction.
export function nextQuota(data: { count?: unknown; until?: unknown } | undefined, now: number, max: number, windowMs: number) {
  const current = data && typeof data.until === 'number' && data.until > now && typeof data.count === 'number' && Number.isInteger(data.count) && data.count >= 0 ? { count: data.count, until: data.until } : { count: 0, until: now + windowMs };
  return current.count >= max ? null : { count: current.count + 1, until: current.until };
}

// Edits are stored separately from the submitter's original feedback and rating.
export type ReviewEdits = Pick<Submission, 'name' | 'role' | 'quote' | 'audience'> & { removePhoto: boolean };
export function parseReviewEdits(value: unknown): ReviewEdits | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const x = value as Record<string, unknown>;
  if (typeof x.removePhoto !== 'boolean') return null;
  const data = parseSubmission({name:x.name, role:x.role, quote:x.quote, audience:x.audience, email:'review@example.invalid', rating:1, consent:true});
  return data ? {name:data.name, role:data.role, quote:data.quote, audience:data.audience, removePhoto:x.removePhoto} : null;
}
export function reviewedSubmission(value: unknown): Submission | null {
  const original = parseSubmission(value);
  if (!original) return null;
  const edits = (value as Record<string, unknown>).reviewEdits;
  if (edits === undefined) {
    if (original.photoPrivate !== true) return original;
    const {image: _privateImage, ...rest} = original;
    return rest;
  }
  const review = parseReviewEdits(edits);
  if (!review) return null;
  const {removePhoto, ...fields} = review;
  const {image, ...rest} = original;
  return {...rest,...fields,...(!removePhoto && original.photoPrivate !== true && image ? {image} : {})};
}
