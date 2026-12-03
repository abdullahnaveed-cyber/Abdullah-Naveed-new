// Shared URL contract. The stable record ID prevents collisions and survives title edits.
const ID = /^[A-Za-z0-9_-]{1,80}$/;
export const SERVICE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function serviceHandle(id: unknown, slug: unknown = ''): string {
  if(typeof id !== 'string' || !ID.test(id)) return '';
  return typeof slug === 'string' && slug.length <= 60 && SERVICE_SLUG.test(slug) ? `${slug}~${id}` : id;
}
export function servicePath(id: unknown, slug: unknown = ''): string {
  const handle = serviceHandle(id,slug); return handle ? `/services/${handle}` : '';
}
export function serviceRouteId(handle: string): string {
  if(ID.test(handle)) return handle;
  const parts=handle.split('~');
  return parts.length===2 && parts[0].length<=60 && SERVICE_SLUG.test(parts[0]) && ID.test(parts[1]) ? parts[1] : '';
}
