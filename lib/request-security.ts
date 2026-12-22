// Server-side request bounds and distributed quotas. No visitor payloads or raw IPs are stored here.
import { createHash } from 'node:crypto';
import { isIP } from 'node:net';
import { adminDb, firebaseConfigured } from './firebase-admin';

export type QuotaScope = 'contact' | 'chat' | 'appointment' | 'availability' | 'search' | 'automation-webhook' | 'newsletter' | 'testimonial-preferences' | 'resource' | 'book-payment';
const WINDOW = 10 * 60_000;
const DAY = 86_400_000;
const policies = {
  newsletter: { visitor: 5, daily: 150 },
  'testimonial-preferences': {visitor:5,daily:100},
  'automation-webhook': { visitor: 10, daily: 100 },
  search: { visitor: 20, daily: 200 },
  contact: { visitor: 5, daily: 300 },
  chat: { visitor: 20, daily: 100 },
  appointment: { visitor: 5, daily: 100 },
  availability: { visitor: 60, daily: 3000 },
  resource: { visitor: 10, daily: 500 },
  'book-payment': { visitor: 5, daily: 200 },
} as const;
export const QUOTA_COLLECTION = 'requestQuotas';
export function quotaPolicy(scope: QuotaScope) {
  const raw = process.env[`SECURITY_${scope.toUpperCase().replace(/-/g,'_')}_DAILY_LIMIT`];
  const n = raw && /^\d+$/.test(raw) ? Number(raw) : NaN;
  return { visitor: policies[scope].visitor, daily: Number.isSafeInteger(n) && n >= 1 && n <= 100_000 ? n : policies[scope].daily };
}
// Trust the self-host X-Real-IP header only when the operator has verified the reverse proxy overwrites it and the Node origin is not directly reachable.
export function visitorKey(req: Request): string {
  const candidate = process.env.VERCEL === '1' ? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() : process.env.SELF_HOST_TRUST_PROXY_IP==='true' ? req.headers.get('x-real-ip')?.trim() : undefined;
  const ip = candidate && isIP(candidate) ? candidate.toLowerCase() : 'unidentified';
  return createHash('sha256').update(ip).digest('hex');
}
function count(data: Record<string, unknown> | undefined, start: number) {
  return data?.start === start && typeof data.count === 'number' && Number.isSafeInteger(data.count) && data.count >= 0 ? data.count : 0;
}
export type QuotaResult = { allowed: true } | { allowed: false; status: 429 | 503; retryAfter: number };
export async function consumeQuota(scope: QuotaScope, req: Request, now = Date.now()): Promise<QuotaResult> {
  if (!firebaseConfigured) return {allowed:false,status:503,retryAfter:60};
  try {
    const db = adminDb(), col = db.collection(QUOTA_COLLECTION), policy = quotaPolicy(scope);
    const start = Math.floor(now / WINDOW) * WINDOW, day = Math.floor(now / DAY) * DAY;
    const visitor = col.doc(`${scope}-visitor-${visitorKey(req)}`), global = col.doc(`${scope}-daily`);
    return await db.runTransaction(async (tx): Promise<QuotaResult> => {
      const [v, g] = await Promise.all([tx.get(visitor), tx.get(global)]);
      const vc = count(v.data(), start), gc = count(g.data(), day);
      if (gc >= policy.daily) return {allowed:false,status:429,retryAfter:Math.max(1,Math.ceil((day+DAY-now)/1000))};
      if (vc >= policy.visitor) return {allowed:false,status:429,retryAfter:Math.max(1,Math.ceil((start+WINDOW-now)/1000))};
      // Firestore TTL may be enabled for expiresAt. Enforcement uses start, not TTL deletion timing.
      tx.set(visitor,{start,count:vc+1,expiresAt:new Date(start+WINDOW+DAY)});
      tx.set(global,{start:day,count:gc+1,expiresAt:new Date(day+2*DAY)});
      return {allowed:true};
    });
  } catch {
    console.error('Request quota unavailable',scope);
    // Fail closed: never bypass a paid AI call or a booking/lead write on quota-store failure.
    return {allowed:false,status:503,retryAfter:60};
  }
}
export async function dailyQuotaUsage(scope: QuotaScope, now = Date.now()) {
  if (!firebaseConfigured) return null;
  try {
    const snap = await adminDb().collection(QUOTA_COLLECTION).doc(`${scope}-daily`).get();
    return count(snap.data(),Math.floor(now/DAY)*DAY);
  } catch { return null; }
}
export type JsonResult = { ok:true; value:unknown } | { ok:false; status:400|413|415; error:string };
// Enforces bytes on the streamed body, not just the untrusted Content-Length header.
export async function readBoundedJson(req: Request, maxBytes: number): Promise<JsonResult> {
  if (req.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') return {ok:false,status:415,error:'Use JSON request format.'};
  if (Number(req.headers.get('content-length')) > maxBytes) return {ok:false,status:413,error:'Request is too large.'};
  const reader = req.body?.getReader();
  if (!reader) return {ok:false,status:400,error:'Invalid request.'};
  try {
    const decoder = new TextDecoder('utf-8',{fatal:true});
    let bytes=0, text='';
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) { void reader.cancel().catch(()=>{}); return {ok:false,status:413,error:'Request is too large.'}; }
      text += decoder.decode(value,{stream:true});
    }
    return {ok:true,value:JSON.parse(text+decoder.decode()) as unknown};
  } catch { return {ok:false,status:400,error:'Invalid request.'}; }
  finally {reader.releaseLock();}
}
