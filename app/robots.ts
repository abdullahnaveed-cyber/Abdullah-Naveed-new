import type { MetadataRoute } from 'next';
import { NOINDEX, SITE_URL } from '@/data/site';
import { crawlerRules, readCrawlerPolicy } from '@/lib/crawler-policy';
import { getCrawlerPolicy } from '@/lib/crawler-settings';
export const dynamic = 'force-dynamic';
export default async function robots(): Promise<MetadataRoute.Robots> {
  // A transient database error must not silently re-enable a previously blocked crawler.
  // Next returns an error response on failure rather than publishing a different policy.
  return crawlerRules(NOINDEX ? readCrawlerPolicy() : await getCrawlerPolicy(), NOINDEX, SITE_URL);
}
