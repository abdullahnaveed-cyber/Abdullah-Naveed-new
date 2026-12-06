export const IMPORT_MODES = ['skip', 'update', 'replace'] as const;
export type ImportMode = typeof IMPORT_MODES[number];
export const isImportMode = (v: unknown): v is ImportMode => IMPORT_MODES.some(m => m === v);
export type ImportRecord = { id: string; data: Record<string, unknown> };
type Row = { title: string; slug: string };
type Target<R> = { row: R; id: string };
export type ImportPlan<R> = { kind: 'create'; target: Target<R> } | { kind: 'update'; target: Target<R>; existing: ImportRecord } | { kind: 'skip' | 'conflict'; target: Target<R>; reason: string };
const titleKey = (v: unknown) => typeof v === 'string' ? v.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ') : '';
export function planImport<R extends Row>(targets: Target<R>[], existing: ImportRecord[], archived: ImportRecord[], archivedIds: Set<string>, slugFor: (data: Record<string, unknown>, id: string) => string, mode: ImportMode): ImportPlan<R>[] {
 const match = (t: Target<R>, record: ImportRecord) => (titleKey(record.data.title) && titleKey(record.data.title) === titleKey(t.row.title)) || slugFor(record.data, record.id) === t.row.slug || record.id === t.id;
 const plans = targets.map((target): ImportPlan<R> => {
  if(targets.some(other => other !== target && (titleKey(other.row.title) === titleKey(target.row.title) || other.row.slug === target.row.slug || other.id === target.id))) return {kind:'conflict', target, reason:'Duplicate spreadsheet identity'};
  const live = existing.filter(record => match(target, record));
  if (live.length > 1) return {kind:'conflict', target, reason:'Title, URL or ID matches multiple existing records'};
  if (archivedIds.has(target.id) || archived.some(record => match(target, record)) || live.some(record => archivedIds.has(record.id))) return {kind:'skip', target, reason:'Archived record protected'};
  if (!live.length) return {kind:'create', target};
  const record = live[0];
  if (mode === 'skip') return {kind:'skip', target, reason:'Existing record'};
  // Hash identity is a collision guard, not permission to overwrite unrelated content.
  if (titleKey(record.data.title) !== titleKey(target.row.title) && slugFor(record.data, record.id) !== target.row.slug) return {kind:'conflict', target, reason:'Record ID collision'};
  return {kind:'update', target, existing:record};
 });
 // Do not let two different spreadsheet rows update the same existing record.
 const counts = new Map<string, number>();
 for (const target of targets) for (const record of existing.filter(record => match(target, record))) counts.set(record.id, (counts.get(record.id) ?? 0) + 1);
 return plans.map(p => p.kind === 'update' && (counts.get(p.existing.id) ?? 0) > 1 ? {kind:'conflict', target:p.target, reason:'Multiple spreadsheet rows match this existing record'} : p);
}
export const SERVICE_CONTENT_FIELDS = ['title','text','seoTitle','seoDescription','tags'] as const;
export const COURSE_CONTENT_FIELDS = ['title','summary','duration','overview','audience','outcomes','delivery','topics','seoTitle','seoDescription','tags'] as const;
export function contentPatch<R extends Row>(row: R, fields: readonly (keyof R)[], mode: ImportMode): Record<string,string> {
 const patch: Record<string,string> = {};
 for (const field of fields) {
  const value = row[field];
  if (typeof value === 'string' && (mode === 'replace' || (mode === 'update' && value.trim() !== ''))) patch[String(field)] = value;
 }
 return patch;
}
