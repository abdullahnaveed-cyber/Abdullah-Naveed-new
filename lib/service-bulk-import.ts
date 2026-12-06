import { SERVICE_SLUG } from './service-path';

export const MAX_SERVICE_ROWS = 100;
export const MAX_SERVICE_FILE = 1_000_000;
export type ServiceRow = { title: string; text: string; slug: string; seoTitle: string; seoDescription: string; tags: string };
export type ServiceImportOptions = { publishDetail: boolean; showWorkWithMe: boolean; showConsulting: boolean; allowIndexing: boolean };
export const serviceTitleKey = (v: string) => v.trim().toLowerCase().replace(/\s+/g, ' ');
export const serviceSlug = (v: string) => v.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-+|-+$/g, '');
const aliases = [
  ['service', 'service name', 'title'],
  ['short description', 'description', 'text'],
  ['url', 'slug', 'service url handle', 'handle'],
  ['meta title', 'seo title', 'seotitle'],
  ['meta description', 'seo description', 'seodescription'],
  ['suggested focus keyword (metrics: not verified)', 'suggested focus keyword', 'focus keyword', 'tags'],
];
export function parseServiceCsv(raw: string): string[][] {
  const result: string[][] = []; let row: string[] = [], cell = '', quoted = false, closed = false;
  raw = raw.replace(/^\uFEFF/, '');
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (quoted) { if (c === '"') { if (raw[i + 1] === '"') { cell += '"'; i++; } else { quoted = false; closed = true; } } else cell += c; continue; }
    if (c === ',' || c === '\n' || c === '\r') {
      row.push(cell); cell = ''; closed = false;
      if (c !== ',') { result.push(row); row = []; if (c === '\r' && raw[i + 1] === '\n') i++; }
    } else if (c === '"' && !cell && !closed) quoted = true;
    else if (closed || c === '"') throw Error('Invalid CSV quoting.');
    else cell += c;
  }
  if (quoted) throw Error('Unclosed CSV quote.');
  if (row.length || cell || closed) { row.push(cell); result.push(row); }
  return result;
}
export function validateServiceRow(value: unknown): ServiceRow | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const r = value as Record<string, unknown>;
  const keys = ['title', 'text', 'slug', 'seoTitle', 'seoDescription', 'tags'] as const;
  if (keys.some(k => typeof r[k] !== 'string')) return null;
  const [title, text, slug, seoTitle, seoDescription, tags] = keys.map(k => (r[k] as string).trim());
  const tagList = tags.split(/[,\n]/).map(v => v.trim()).filter(Boolean);
  if (!title || title.length > 120 || !text || text.length > 400 || !slug || slug.length > 60 || !SERVICE_SLUG.test(slug) || seoTitle.length > 300 || seoDescription.length > 300 || tags.length > 2000 || tagList.length > 30 || tagList.some(v => v.length > 40)) return null;
  return { title, text, slug, seoTitle, seoDescription, tags };
}
export function parseServiceSheet(matrix: unknown): { rows: ServiceRow[]; error?: string } {
  const bad = (error: string) => ({ rows: [], error });
  if (!Array.isArray(matrix) || matrix.length < 2 || matrix.length > MAX_SERVICE_ROWS + 1) return bad('Use a header row and 1–100 service rows.');
  if (!matrix.every(r => Array.isArray(r) && r.length <= 50 && r.every(v => v == null || typeof v === 'string'))) return bad('Use text cells only (maximum 50 columns).');
  const header = (matrix[0] as (string | null)[]).map(v => serviceTitleKey((v ?? '').replace(/^\uFEFF/, '')));
  const idx = aliases.map(names => header.findIndex(h => names.includes(h)));
  if (idx[0] < 0 || idx[1] < 0) return bad('Missing Service or Short description column.');
  const rows: ServiceRow[] = [], titles = new Set<string>(), slugs = new Set<string>();
  for (let i = 1; i < matrix.length; i++) {
    const r = matrix[i] as (string | null)[];
    if (r.every(v => !v?.trim())) continue;
    const [title, text, url, seoTitle, seoDescription, tags] = idx.map(n => (r[n] ?? '').trim());
    const slug = url ? url.replace(/^\/services\//, '').replace(/\/$/, '') : serviceSlug(title);
    const row = validateServiceRow({ title, text, slug, seoTitle, seoDescription, tags });
    if (!row) return bad(`Row ${i + 1}: invalid or overlong title, description, URL or SEO field.`);
    const key = serviceTitleKey(title);
    if (titles.has(key) || slugs.has(slug)) return bad(`Row ${i + 1}: duplicate title or URL in this file.`);
    titles.add(key); slugs.add(slug); rows.push(row);
  }
  return rows.length ? { rows } : bad('No service records found.');
}
