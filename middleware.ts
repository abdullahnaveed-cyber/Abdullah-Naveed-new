import { NextResponse, type NextRequest } from 'next/server';
import { redirectSource } from './lib/url-redirect-policy';
import { runtimeRedirectRules } from './lib/url-redirect-store';
export async function middleware(request: NextRequest) {
  // No writes, no auth or private pages, no redirecting form submissions.
  if (process.env.URL_REDIRECTS_DISABLED === 'true') return NextResponse.next();
  if (request.method !== 'GET' && request.method !== 'HEAD') return NextResponse.next();
  const from = redirectSource(request.nextUrl.pathname);
  if (!from) return NextResponse.next();
  if (from === '/search') return NextResponse.next();
  const rule = (await runtimeRedirectRules()).find(r => r.enabled && r.from === from);
  if (!rule) return NextResponse.next();
  // Relative Location keeps the current origin; incoming query strings are deliberately discarded.
  return new Response(null, {status: rule.status, headers: {Location: rule.to, 'Cache-Control': 'no-store'}});
}
export const config = {
  runtime: 'nodejs',
  matcher: ['/((?!api(?:/|$)|admin(?:/|$)|_next(?:/|$)|_vercel(?:/|$)|faq(?:/|$)|cv(?:/|$)|services(?:/|$)|.*\\.).+)'],
};
