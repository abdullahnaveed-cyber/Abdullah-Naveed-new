# Master plan — release 01: App Store & SEO baseline

## Scope
The source of the roadmap is `Website-Implementation-Master-Report.docx` v1.0, 2 December 2026. This is a scoped code patch, not a complete implementation of the master plan. It starts R0 and R1, and adds the requested searchable app catalogue. The baseline was reconstructed from the supplied repository archive and later changed-file ZIPs; the current GitHub commit was not available here. No production deployment, account connection, backup or migration has been performed.

## What changed
- `/admin/integrations` retains all 14 existing provider forms, status logic, diagnostics, files, logs, and settings. The Browse app store action opens `/admin/integrations/catalog`; searches on the existing page also link to the catalogue with the same term. Built-in cards link to existing Manage screens, not a fake installer.
- `/admin/integrations/catalog`: 42 curated entries (14 built in, 28 discovery candidates), keyword aliases, categories and built-in/discovery filters. Search WordPress directory submits a bounded query to the official plugin info API; external results are displayed as text only, with links restricted to official WordPress plugin slugs. No code is downloaded, executed or installed. Shopify App Store opens separately; there is no Shopify store/app installation adapter. A failed directory request shows an explicit error and a link for direct browsing. Search terms are sent to WordPress only when the external search form is submitted. Never enter credentials into search or request fields.
- Request a new integration saves a deduplicated, admin-only name in `integrationRequests` (automatically created on first request). The queue is informational, most recent 50 shown, not an automated installation job. Existing Firestore rules deny browser access; no rule changes required. Every write calls `requireAdmin`. Requests don't store credentials, scripts or arbitrary URLs. Provider URLs and supported native IDs come from the code registry.
- Google Calendar API is explicitly a discovery entry requiring a connector. Previously uploaded OAuth JSON is still managed in Integration Files; no OAuth or calendar synchronization was added. Existing Google booking-page URL remains supported by the original calendar adapter.
- `/admin/seo/audit`: checks 12 main pages for missing custom metadata, duplicate custom titles/descriptions and editorial length review. Distinguishes not checked (read error) from blank (fallback). Not a live crawler audit, nor a ranking score. No visible copy or SEO field mutations.
- Sitemap: excludes routes guarded by `getPage` when hidden, plus their detail URLs where implemented. Deduplicates paths, omits CV and noindex environments, removes invented current-date and publication-date lastModified values. Accurate modification timestamps and strict published-route eligibility across all content readers are still pending. `VERCEL_ENV=preview` sets global noindex on the server. This assumes Vercel system variables are exposed; set `NEXT_PUBLIC_NOINDEX=true` for other nonproduction environments. Robots is not an authentication boundary.
- `scripts/check-release.cjs`: fail-fast local release gate, no type suppression. Requires dependencies installed; runs prebuild check, local contract checks, focused regression tests, full `tsc` and Next build. No claim this gate has passed with actual dependencies here.

## Installation / release gate
1. Work on a fresh branch from the latest *correct* repository. Run `git status --short` and `git log -1 --oneline`. Preserve current work; don't reset or overwrite package-lock. Back up Firestore and media before deployment; test restore in staging.
2. Extract this ZIP into a separate folder and merge paths into the project root. Review `git diff` and `git status` (including untracked new files). Verify the prior appointment recovery and integration files patches are already present. This ZIP contains only changed source and new tests; not a full project.
3. In the correct Codespace run `npm ci && node scripts/check-release.cjs`. If dependency sync fails, investigate package manifest vs lock file before rebuilding. Do not use `npm audit fix --force`. If the gate fails, do not push to main; retain full error output. Review `npm audit` independently.
4. Test in a preview/staging deployment with test accounts and non-production data. Check app catalogue search, request deduplication, provider status, Google/Bing file upload, admin access, appointment approval, enrollments, metadata/sitemap, mobile browser and consent. For directory search try Yoast SEO and a nonexistent name. Test provider connectivity separately. Use a verified backup and rollback plan. Keep production secrets out of staging and source control.
5. After gates pass, commit the scoped changes and deploy using normal release process. To roll back, revert the patch commit; no existing settings or content migrations were introduced. New requests remain private in Firestore; do not delete them indiscriminately.

## Local verification
- 223 TS/TSX syntax and local import/export checks; 33 Next-style page contracts in reconstructed project.
- New app catalogue and SEO health tests passed using mocked provider/content/Firestore. Appointment, enrollment, integration files, integration configuration and search listing regression tests passed.
- Full Next build, real Firebase, browser UI, real WordPress directory response and actual production repository were NOT verified. Network DNS unavailable here, project dependencies not installed. Missing prior CV/FAQ/gallery modules were restored in the local test reconstruction from earlier supplied archives only; not included in this patch.

## Master report progress
| Release | Status / next work |
| --- | --- |
| R0 · Production baseline, security | Release gate added; actual clean build, staging, backup/restore, dependency audit, auth/privacy review pending. |
| R1 · Service pages and technical SEO | Main-page saved metadata audit, sitemap correction and preview noindex implemented; dedicated service URLs, per-page indexing, detail audit, redirect manager, real crawl and lastmod pending. |
| R2 · Entity, GEO/AIO/AEO and local SEO | Pending; verified profile, schema, public evidence, questions, AI crawler settings and dynamic llms.txt. |
| R3 · SXO and global search | Pending; published search index, user journeys, mobile and accessibility. |
| R4 · Media and content workflows | Pending; storage selection, reuse, safe bulk actions, revisions, pagination. |
| R5 · CRM and communication | Pending; lead pipeline, notes, follow-ups, subscriber consent, reliable notifications; existing appointment/enrollment features preserved. |
| R6 · Analytics and AI automation | Pending; live provider access, real traffic/citation data, editorial and quota safeguards. |
| R7 · Final release audit | Pending; full production/staging gates, monitoring and restore plan. |

## References
- https://developer.wordpress.org/reference/functions/plugins_api/ — official query_plugins API documentation.
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap — use accurate lastmod, or omit it.
