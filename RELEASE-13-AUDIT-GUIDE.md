# Release 13 — production audit and bounded hardening

Baseline: deployed Release 12 (deployment reported by owner). No database write, external send, authenticated production test, provider activation, permanent-domain or Visa Hosting cutover was performed during development.

## Changes
- Theme rendering: independently validate all five saved hex theme values before interpolating them into the raw CSS style element. Valid saved colors are byte-for-byte unchanged; malformed legacy/imported values use existing defaults without rewriting database records.
- Admin login: reject missing, non-integer, non-finite, stale and more than 30 seconds future-dated authentication timestamps. Existing five-minute freshness, revocation, allowlist, role, CSRF-origin and session-cookie checks are retained.
- Public testimonial endpoint: use the existing bounded UTF-8 JSON stream reader, require exact application/json media type (parameters allowed), preserve the existing submission validation, per-email/global quota, moderation and privacy policy.
- Content transfer: reject exports exceeding the existing 1.8 MB importer limit instead of delivering an oversized file. Existing 20-record scope and field allowlist preserved. For oversized records use the separate backup tool; no data truncation or deletion. Smaller importable batches are not implemented here.
- Automation outbox: authenticated admin acknowledgement of ambiguous deliveries or sending claims at least 15 minutes old. Verify actual outcome in the provider console first. Acknowledgement never sends, retries, marks accepted, or changes original state. Original job and history retained; one acknowledgement only. Existing retry policy retained. No arbitrary connectors or unrestricted workflow engine added.
- Performance/SEO: homepage SEO metadata now uses one Firestore snapshot for saved metadata and noindex (instead of two independent reads); failures remain fail-closed for configured storage. No measured speed claim.
- Read-only deployment auditor: release marker 13, check all five cron routes and four protected API routes without credentials, require private no-store, and reject unexpectedly empty production sitemap. No authenticated calls or live writes. An intentionally all-noindex production site may need manual review of empty sitemap. Existing UI assets, CSS, package manifests and hosting flags retained.

## Verification performed
- All 57 `scripts/test-*.cjs` scripts returned zero in offline environment. Two icon tests explicitly used mock exports (`--mock`, `SOCIAL_ICON_MOCK=1`); provider tests use mocks.
- 371 TS/TSX syntax/local import-export checks, 65 page argument contracts passed; not full TypeScript typecheck.
- Placeholder check passed. npm ci --offline --ignore-scripts --no-audit failed with ENOTCACHED for locked zwitch@2.0.4. npm audit --omit=dev --audit-level=high failed because registry.npmjs.org could not resolve (EAI_AGAIN). No claim that dependencies are vulnerability-free.
- Public homepage was retrievable from web inspection; seven inner URLs could not be retrieved using that access method. This is not proof of downtime or successful route verification. No rendered browser screenshot, admin login, real form submission, live Firebase/Calendar/Meet/Resend run, Lighthouse, restore test or full build was performed.

## Deployment
1. Back up repository. Apply incremental patch over deployed Release 12. Cumulative patch contains additions/changed files relative to Release 08.0; full source contains repository directory. Do not upload secret local environment files. Keep current Vercel settings and existing feature flags unchanged.
2. Commit and deploy. Confirm Vercel build succeeds; check `data-site-release="13"` in page source.
3. In a network-enabled checkout run `npm ci`, `npm run check:release`, and `npm audit --omit=dev --audit-level=high`. Check reported issues against official advisories before making dependency changes. Do not deploy on a failed release gate.
4. Run `npm run audit:deployed -- https://itsabdullahnaveed.vercel.app` and `npm run measure:host -- https://itsabdullahnaveed.vercel.app`. Review hidden or intentionally noindex pages separately. Run Lighthouse in real mobile and desktop browsers.
5. Use test records and a test provider account for authenticated admin role checks, forms, appointments, CRM, editorial workflows, content backup/import/recovery, email campaign delivery analytics, Calendar/Meet and automation. Verify provider events manually before acknowledging an outbox job. Do not resend an ambiguous event. Check backup schedule and isolated restore independently.

## Remaining work / blockers
Full unrestricted visual automation, additional connectors, true two-way Calendar synchronization, advanced campaign editing and authenticated live provider QA remain outside this bounded audit patch. Real production performance and security certification are not complete; the audit is not a penetration test. Full dependency and build verification requires network-enabled dependencies. Permanent domain, DNS, SSL and Visa Hosting migration are intentionally pending. No new dependencies or environment flags introduced.
