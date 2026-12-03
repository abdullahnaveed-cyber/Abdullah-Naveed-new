// Explicitly allow only collections with an existing, verified public visibility switch.
const ID = /^[A-Za-z0-9_-]{1,80}$/;
export function bulkHidePatch(collection: string): Record<string, boolean> | null {
  switch (collection) {
    case 'posts': return {published:false};
    case 'activities': return {published:false,featured:false};
    case 'testimonials': case 'affiliations': case 'certifications': return {hidden:true};
    default: return null;
  }
}
export function validBulkIds(values: unknown[]): string[] | null {
  if (!values.length || values.length > 50 || values.some(v => typeof v !== 'string' || !ID.test(v))) return null;
  return [...new Set(values as string[])];
}
