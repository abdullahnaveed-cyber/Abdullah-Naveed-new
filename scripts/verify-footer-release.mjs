// Read-only check of the actual production HTML, not the build cache status.
const raw = process.argv[2];
if (!raw) { console.error('Usage: node scripts/verify-footer-release.mjs https://your-site.example'); process.exit(1); }
try {
  const url = new URL('/', raw);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('HTTP(S) URL required');
  url.searchParams.set('ui_check', '08.6');
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  const footer = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)?.[0] ?? '';
  if (!/data-footer-release="08\.6"/.test(footer)) throw new Error('08.6 footer marker missing; check the deployed commit and domain.');
  if (/class="[^"]*\bfooter-marquee-control(?:s)?\b/.test(footer)) throw new Error('Legacy marquee control still present.');
  console.log('PASS: Release 08.6 footer is present in the returned HTML and old control markup is absent.');
} catch (error) { console.error(error instanceof Error ? error.message : String(error)); process.exitCode = 1; }
