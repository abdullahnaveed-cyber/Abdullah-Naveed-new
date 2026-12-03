export type UrlRedirect = { from: string; to: string; status: 301 | 302; enabled: boolean; revision: number };
export const REDIRECT_LIMIT = 250;
const main = new Set(['/', '/about', '/consulting', '/training', '/activities', '/work-with-me', '/blog', '/contact', '/privacy', '/terms', '/testimonials']);
const blocked = /^(?:admin|api|_next|_vercel|faq|cv|public|services|robots|sitemap|llms)(?:\/|$)/i;
const detail = /^\/(?:blog|training|activities|work-with-me|services)\/[A-Za-z0-9_~-]+$/;
export function cleanPath(value: unknown): string {
  if (typeof value !== 'string') return '';
  const raw = value.trim();
  if (raw.length > 200 || !/^\/(?:[A-Za-z0-9_~-]+(?:\/[A-Za-z0-9_~-]+)*\/?)?$/.test(raw)) return '';
  return raw === '/' ? raw : raw.replace(/\/$/, '');
}
export function redirectSource(value: unknown): string {
  const p = cleanPath(value);
  return p && !main.has(p.toLowerCase()) && !blocked.test(p.slice(1)) ? p : '';
}
export function redirectDestination(value: unknown): string {
  const p = cleanPath(value);
  return main.has(p) || detail.test(p) ? p : '';
}
export function validateRules(rules: UrlRedirect[]): void {
  if (rules.length > REDIRECT_LIMIT) throw Error(`Maximum ${REDIRECT_LIMIT} redirect rules. Remove unused rules first.`);
  const sources = new Set<string>();
  for (const r of rules) {
    if (!r || redirectSource(r.from) !== r.from || !r.from || redirectDestination(r.to) !== r.to || !r.to || ![301,302].includes(r.status) || typeof r.enabled !== 'boolean' || !Number.isSafeInteger(r.revision) || r.revision < 1) throw Error('Invalid redirect rule. Use a supported internal path.');
    if (sources.has(r.from)) throw Error('A redirect for this source already exists. Edit the existing rule.');
    sources.add(r.from);
  }
  if (rules.some(r => sources.has(r.to))) throw Error('Redirect chains and loops are not allowed. Point directly to the final page.');
}
export function readRules(value: unknown): UrlRedirect[] {
  if (!Array.isArray(value)) throw Error('Invalid redirect configuration.');
  validateRules(value as UrlRedirect[]);
  return value.map(({from,to,status,enabled,revision}) => ({from,to,status,enabled,revision}));
}
export function updateRules(rules: UrlRedirect[], fd: FormData): UrlRedirect[] {
  const from = redirectSource(fd.get('from'));
  if (!from) throw Error('Enter a legacy path, such as /old-page. Protected and main-page paths are excluded.');
  const existing = rules.find(r => r.from === from);
  const revision = fd.get('revision');
  if (revision !== (existing ? String(existing.revision) : '0')) throw Error('This rule changed or already exists. Refresh and try again.');
  if (fd.get('operation') === 'delete') {
    if (!existing) throw Error('Rule no longer exists.');
    return rules.filter(r => r.from !== from);
  }
  if (from === '/search') throw Error('The search page is reserved.');
  const to = redirectDestination(fd.get('to'));
  const rawStatus = fd.get('status');
  if (!to || (rawStatus !== '301' && rawStatus !== '302')) throw Error('Choose a supported public page path and redirect type.');
  const next: UrlRedirect = {from, to, status: rawStatus === '301' ? 301 : 302, enabled: fd.get('enabled') === 'on', revision: (existing?.revision ?? 0) + 1};
  const updated = [...rules.filter(r => r.from !== from), next];
  validateRules(updated);
  return updated;
}
