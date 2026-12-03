import { adminDb, firebaseConfigured } from '@/lib/firebase-admin';
import { readCrawlerPolicy } from '@/lib/crawler-policy';
export async function getCrawlerPolicy(strict=false) {
  if (!firebaseConfigured) { if(strict) throw new Error('Database unavailable'); return readCrawlerPolicy(); }
  try { return readCrawlerPolicy((await adminDb().collection('settings').doc('crawlerPolicy').get()).data() ?? {}); }
  catch (error) { if(strict) throw error; console.error('Crawler policy read failed'); throw error; }
}
