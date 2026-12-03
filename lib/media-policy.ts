export const mediaId = (id: unknown): id is string => typeof id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(id);
export const MEDIA_PAGE_SIZE = 20;
export function validateMedia(name: unknown, image: unknown) {
  if(typeof name !== 'string' || !name.trim() || name.trim().length > 100 || typeof image !== 'string' || image.length > 700000) return null;
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
  if(!match) return null;
  const bytes = Buffer.from(match[2], 'base64');
  if(bytes.toString('base64') !== match[2]) return null;
  const valid = match[1] === 'jpeg' ? bytes.length > 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 : match[1] === 'png' ? bytes.length > 24 && bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) : bytes.length > 16 && bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP';
  return valid ? {name:name.trim(),image,bytes:bytes.length} : null;
}
