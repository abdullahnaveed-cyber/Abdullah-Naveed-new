// These public collections already respect the stored order field.
export const orderCollections = ['affiliations','faqs','seoFaqs','services','batches','problems','work','achievements','expertise','skills'] as const;
export const MAX_ORDER_RECORDS = 200;
export const canReorder = (value: unknown): value is typeof orderCollections[number] => orderCollections.some(k=>k===value);
export type OrderedRecord = { id: string; order: unknown };
export function sortRecords<T extends OrderedRecord>(rows: T[]): T[] {
  const value=(n: unknown)=>typeof n==='number'&&Number.isFinite(n)?n:0;
  return [...rows].sort((a,b)=>value(a.order)-value(b.order)||(a.id<b.id?-1:a.id>b.id?1:0));
}
export function parseOrder(value: unknown): string[] | null {
  if(typeof value!=='string'||value.length>18000)return null;
  try {
    const ids: unknown=JSON.parse(value);
    if(!Array.isArray(ids)||!ids.length||ids.length>MAX_ORDER_RECORDS||ids.some(id=>typeof id!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(id))||new Set(ids).size!==ids.length)return null;
    return ids;
  } catch {return null;}
}
export function validReorder(current: string[], baseline: string[], next: string[]) {
  return current.length===baseline.length&&current.length===next.length&&current.every((id,i)=>id===baseline[i])&&new Set(next).size===next.length&&next.every(id=>current.includes(id));
}
export function moveRecord<T>(rows:T[], from:number, to:number):T[] {
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=rows.length||to>=rows.length||from===to)return rows;
  const next=[...rows];next.splice(to,0,next.splice(from,1)[0]);return next;
}
