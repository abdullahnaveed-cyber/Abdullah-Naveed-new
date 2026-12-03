# Release 04B — Page indexing and public service content

Apply on top of Release 04 Foundation. No new npm packages, environment variables, or collections. Merge changed files at the repository root. Do not copy a stale lock file.

## Admin
- Search Engine Listings: choose index or noindex on each of the 10 non-private main pages. This does not hide pages from visitors and does not change individual detail URLs. CV and private FAQ remain non-indexable. Global NOINDEX wins. Saved page policies are stored as a boolean `noindex` in the existing page SEO document (homepage: settings/site). A configured database read failure returns noindex for the page. When Firebase is not configured, existing global behavior applies. Sitemap excludes noindex main URLs; the optional llms.txt index omits content associated with excluded main pages. Indexing changes are not instantaneous in search engines.
- Services: optional expert insight, key takeaways (one per line), supporting references (HTTPS, one per line), and public questions/answers (question on first line, answer on subsequent lines, blank line between pairs). Only saved service content is rendered, and only on a published standalone service page. The private FAQ collection is never copied. References are user-supplied, not automatically fact-checked. No special AI schema or guaranteed search appearance. The existing independent SEO fields remain separate.

## Release check
Run `node scripts/check-release.cjs` in Codespaces after dependencies are installed. The existing gate already includes the updated tests. Test noindex and restore indexing on a staging page, inspect metadata and sitemap, and publish a test service only in staging. Check mobile and keyboard accessibility. Commit only when the build and staging checks succeed.

## Verified locally
242 TS/TSX syntax/import-export checks and 38 isolated page contracts; mock tests for page SEO, sitemap, private FAQ, service pages, data-only policy, crawler controls, admin saves, request security and testimonial privacy passed. Full dependency-backed typecheck, Next.js build, live Firebase and browser rendering not verified.

## Scope remaining
Website-wide Redirect Manager, IndexNow, full cross-record GEO planning and review workflows, advanced local/entity editing, detail-page indexing beyond services, and Release 05 are not included.

## Rollback
Revert the release commit (not the database). Saved new fields are additive and harmless to the previous readers; note that reverting page indexing code will stop enforcing the new main-page preferences. Recheck sitemap and noindex after rollback.
