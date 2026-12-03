// Public submission validation and an explicit publication allowlist.
export const MAX_TESTIMONIAL_BODY = 8192;
export type Submission = { name: string; email: string; role: string; audience: 'student' | 'client'; quote: string; rating: number; consent: true };
export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export function parseSubmission(value: unknown): Submission | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const x = value as Record<string, unknown>;
  const text = (v: unknown) => typeof v === 'string' ? v.trim() : '';
  const name = text(x.name), email = text(x.email).toLowerCase(), role = text(x.role), quote = text(x.quote);
  if (name.length < 2 || name.length > 80 || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || role.length > 80 || quote.length < 10 || quote.length > 800 || (x.audience !== 'student' && x.audience !== 'client') || typeof x.rating !== 'number' || !Number.isInteger(x.rating) || x.rating < 1 || x.rating > 5 || x.consent !== true) return null;
  return { name, email, role, quote, audience: x.audience, rating: x.rating, consent: true };
}
export function publicationFields(data: Submission) {
  return { name: data.name, role: data.role, quote: data.quote, audience: data.audience, rating: data.rating, hidden: false, order: 0 };
}
// Check both a per-email quota and an installation-wide hourly quota in a transaction.
export function nextQuota(data: { count?: unknown; until?: unknown } | undefined, now: number, max: number, windowMs: number) {
  const current = data && typeof data.until === 'number' && data.until > now && typeof data.count === 'number' && Number.isInteger(data.count) && data.count >= 0 ? { count: data.count, until: data.until } : { count: 0, until: now + windowMs };
  return current.count >= max ? null : { count: current.count + 1, until: current.until };
}
