import 'server-only';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { adminDb } from './firebase-admin';

export type VerificationProvider = 'google' | 'bing';
export type VerificationFile = { provider: VerificationProvider; filename: string; content: string; updatedAt: number };
export type CalendarCredentials = { client_id: string; client_secret: string; redirect_uris: string[] };
type Envelope = { version: 1; iv: string; tag: string; ciphertext: string; updatedAt: number };
const PUBLIC_COLLECTION = 'integrationVerificationFiles';
const PRIVATE_COLLECTION = 'integrationPrivateCredentials';
const AAD = Buffer.from('abdullah-naveed/google-calendar-oauth/v1');
export const MAX_VERIFICATION_BYTES = 16384;
export const MAX_CREDENTIAL_BYTES = 65536;
export function verificationProvider(filename: string): VerificationProvider | null {
  if (filename === filename.trim() && /^google[A-Za-z0-9_-]{1,100}\.html$/.test(filename)) return 'google';
  if (filename === 'BingSiteAuth.xml') return 'bing';
  return null;
}
export function validateVerification(provider: VerificationProvider, filename: string, content: string): boolean {
  if (verificationProvider(filename) !== provider || Buffer.byteLength(content, 'utf8') > MAX_VERIFICATION_BYTES) return false;
  const body = content.replace(/^\uFEFF/, '').trim();
  if (provider === 'google') return body === `google-site-verification: ${filename}`;
  // Only the provider's simple XML verification document; no DTD, attributes, external entities or scripts.
  return /^(?:<\?xml\s+version=["']1\.0["'](?:\s+encoding=["'](?:UTF-8|utf-8)["'])?\s*\?>\s*)?<users>\s*<user>\s*[A-Za-z0-9_-]{8,256}\s*<\/user>\s*<\/users>$/.test(body);
}
export function parseCalendarCredentials(content: string): CalendarCredentials {
  if (Buffer.byteLength(content, 'utf8') > MAX_CREDENTIAL_BYTES) throw new Error('Invalid credentials');
  const data: unknown = JSON.parse(content.replace(/^\uFEFF/, ''));
  if (!data || typeof data !== 'object' || Array.isArray(data) || !('web' in data) || Object.keys(data).length !== 1) throw new Error('Expected Google OAuth Web application JSON');
  const web = data.web;
  if (!web || typeof web !== 'object' || Array.isArray(web)) throw new Error('Invalid credentials');
  const w = web as Record<string, unknown>;
  if (typeof w.client_id !== 'string' || !/^[A-Za-z0-9_-]{1,200}\.apps\.googleusercontent\.com$/.test(w.client_id) || typeof w.client_secret !== 'string' || !/^[A-Za-z0-9_-]{8,256}$/.test(w.client_secret)) throw new Error('Invalid credentials');
  const redirects = w.redirect_uris ?? [];
  if (!Array.isArray(redirects) || redirects.length > 30 || !redirects.every((v): v is string => {
    if (typeof v !== 'string' || v.length > 2000) return false;
    try { const url = new URL(v); return !url.username && !url.password && !url.hash && (url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost','127.0.0.1','[::1]'].includes(url.hostname))); } catch { return false; }
  })) throw new Error('Invalid redirect URIs');
  // Ignore provider endpoint fields; future OAuth implementation must use fixed Google endpoints.
  return { client_id: w.client_id, client_secret: w.client_secret, redirect_uris: redirects };
}
function encryptionKey(): Buffer {
  const raw = process.env.INTEGRATION_FILES_ENCRYPTION_KEY?.trim() ?? '';
  const key = Buffer.from(raw, 'base64');
  if (key.length !== 32 || key.toString('base64') !== raw) throw new Error('Encryption key unavailable');
  return key;
}
export function encryptionConfigured(): boolean { try { encryptionKey(); return true; } catch { return false; } }
export function encryptCalendarCredentials(credentials: CalendarCredentials): Envelope {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  cipher.setAAD(AAD);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(credentials), 'utf8'), cipher.final()]);
  return { version: 1, iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), ciphertext: ciphertext.toString('base64'), updatedAt: Date.now() };
}
function decryptCalendarCredentials(envelope: Envelope): CalendarCredentials {
  if (envelope.version !== 1) throw new Error('Unsupported credential version');
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(envelope.iv,'base64'));
  decipher.setAAD(AAD); decipher.setAuthTag(Buffer.from(envelope.tag,'base64'));
  const plaintext = Buffer.concat([decipher.update(Buffer.from(envelope.ciphertext,'base64')),decipher.final()]).toString('utf8');
  return parseCalendarCredentials(JSON.stringify({web:JSON.parse(plaintext)}));
}
export async function storeVerificationFile(provider: VerificationProvider, filename: string, content: string) {
  if (!validateVerification(provider, filename, content)) throw new Error('Invalid verification file');
  await adminDb().collection(PUBLIC_COLLECTION).doc(provider).set({provider,filename,content,updatedAt:Date.now()});
}
export async function getVerificationFile(filename: string): Promise<VerificationFile | null> {
  const provider = verificationProvider(filename); if (!provider) return null;
  const data = (await adminDb().collection(PUBLIC_COLLECTION).doc(provider).get()).data();
  if (!data || data.filename !== filename || data.provider !== provider || typeof data.content !== 'string' || !validateVerification(provider,filename,data.content)) return null;
  return {provider,filename,content:data.content,updatedAt:Number(data.updatedAt)||0};
}
export async function verificationSummaries() {
  const providers: VerificationProvider[] = ['google','bing'];
  return Promise.all(providers.map(async provider => {
    const data = (await adminDb().collection(PUBLIC_COLLECTION).doc(provider).get()).data();
    return {provider,filename:typeof data?.filename==='string' && verificationProvider(data.filename)===provider && typeof data.content==='string' && validateVerification(provider,data.filename,data.content) ? data.filename : '',updatedAt:Number(data?.updatedAt)||0};
  }));
}
export async function deleteVerificationFile(provider: VerificationProvider) {
  if (provider !== 'google' && provider !== 'bing') throw new Error('Invalid provider');
  await adminDb().collection(PUBLIC_COLLECTION).doc(provider).delete();
}
export async function storeCalendarCredentials(content: string) {
  const credentials = parseCalendarCredentials(content);
  await adminDb().collection(PRIVATE_COLLECTION).doc('googleCalendarOAuth').set(encryptCalendarCredentials(credentials));
}
export async function calendarCredentialStatus(): Promise<{state:'missing'|'stored'|'locked';updatedAt:number}> {
  const data = (await adminDb().collection(PRIVATE_COLLECTION).doc('googleCalendarOAuth').get()).data();
  if (!data) return {state:'missing',updatedAt:0};
  try { decryptCalendarCredentials(data as Envelope); return {state:'stored',updatedAt:Number(data.updatedAt)||0}; }
  catch { return {state:'locked',updatedAt:Number(data.updatedAt)||0}; }
}
export async function deleteCalendarCredentials() { await adminDb().collection(PRIVATE_COLLECTION).doc('googleCalendarOAuth').delete(); }
