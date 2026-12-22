/** Explicit policy for known crawlers. No user-supplied agent names or paths. */
export const crawlerOptions = [
  { key: 'openaiSearch', agent: 'OAI-SearchBot', label: 'ChatGPT Search', kind: 'Search' },
  { key: 'perplexity', agent: 'PerplexityBot', label: 'Perplexity', kind: 'Search' },
  { key: 'claudeSearch', agent: 'Claude-SearchBot', label: 'Claude Search', kind: 'Search' },
  { key: 'openaiTraining', agent: 'GPTBot', label: 'OpenAI model training', kind: 'Training' },
  { key: 'claudeTraining', agent: 'ClaudeBot', label: 'Anthropic model training', kind: 'Training' },
  { key: 'googleExtended', agent: 'Google-Extended', label: 'Google extended AI use', kind: 'Other AI use' },
] as const;
export type CrawlerKey = typeof crawlerOptions[number]['key'];
export type CrawlerPolicy = Record<CrawlerKey, boolean>;
export function readCrawlerPolicy(raw: Record<string, unknown> = {}): CrawlerPolicy {
  return Object.fromEntries(crawlerOptions.map(({key}) => [key, raw[key] !== false])) as CrawlerPolicy;
}
export function parseCrawlerForm(fd: FormData): CrawlerPolicy {
  return Object.fromEntries(crawlerOptions.map(({key}) => [key, fd.get(key) === 'on'])) as CrawlerPolicy;
}
export function crawlerRules(policy: CrawlerPolicy, noindex: boolean, siteUrl: string) {
  if (noindex) return { rules: [{ userAgent: '*', disallow: '/' }] };
  return { rules: [
    { userAgent: '*', allow: ['/', '/api/og'], disallow: ['/admin', '/api/', '/site-edit', '/books/login', '/books/my', '/books/read/'] },
    ...crawlerOptions.filter(({key}) => !policy[key]).map(({agent}) => ({userAgent:agent, disallow:'/'})),
  ], sitemap: `${siteUrl}/sitemap.xml` };
}
