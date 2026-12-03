import { adminDb, firebaseConfigured } from './firebase-admin';
import { readRules, updateRules, type UrlRedirect } from './url-redirect-policy';
const ref = () => adminDb().collection('settings').doc('urlRedirects');
export async function getRedirectRules(): Promise<UrlRedirect[]> {
  if (!firebaseConfigured) throw Error('Firebase configuration unavailable.');
  const doc = await ref().get();
  return doc.exists ? readRules(doc.data()?.rules) : [];
}
export async function changeRedirectRules(fd: FormData) {
  if (!firebaseConfigured) throw Error('Firebase configuration unavailable.');
  const db = adminDb();
  const doc = db.collection('settings').doc('urlRedirects');
  await db.runTransaction(async tx => {
    const old = await tx.get(doc);
    const rules = old.exists ? readRules(old.data()?.rules) : [];
    tx.set(doc, { rules: updateRules(rules, fd) }, { merge: true });
  });
}
// Cache only validated public rules. Coalesce cold lookups; never reuse expired rules on read failure.
let cache: {until: number; rules: UrlRedirect[]} | undefined;
let loading: Promise<UrlRedirect[]> | undefined;
export async function runtimeRedirectRules(): Promise<UrlRedirect[]> {
  if (cache && cache.until > Date.now()) return cache.rules;
  if (!loading) loading = getRedirectRules().then(rules => {
    cache = {until: Date.now() + 30_000, rules}; return rules;
  }).catch(() => {
    cache = {until: Date.now() + 5_000, rules: []}; return [];
  }).finally(() => { loading = undefined; });
  return loading;
}
