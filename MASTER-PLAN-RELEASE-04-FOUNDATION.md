# Master Plan — Release 04 foundation

Apply only after Release 03 has been deployed successfully. This patch is based on the accumulated local source, not a verified checkout of your deployed GitHub commit. It does not change package.json or package-lock.json.

## What changes
- Admin → Website & settings → Search & AI optimization: public-content readiness checks and links to the existing source-of-truth editors. These are counts/checklists, not SEO scores or measured AI visibility. Readers can return empty arrays on database errors, so a zero count is not conclusive.
- Six crawler preferences (ChatGPT Search, Perplexity, Claude Search, GPTBot, ClaudeBot, Google-Extended) are saved in `settings/crawlerPolicy` by an authenticated admin. Existing permissive crawler behavior is retained until explicitly changed. Googlebot/Bingbot use the wildcard rules. Private/admin/API routes remain excluded; actual privacy depends on authorization, not robots.txt. Global preview/noindex blocks all crawling. If configured Firestore cannot be read, robots.txt fails rather than silently re-enabling a previously blocked crawler. Crawler rules are advisory and third parties may cache them. Google-Extended is not a Google Search indexing toggle.
- ProfilePage data derives from the displayed public name, professional title and expertise, not the private CV. ContactPage data uses only the public office address already displayed on Contact, when the maps integration is enabled. No fake LocalBusiness entity, opening hours, ratings or credentials.
- Home FAQ JSON-LD is generated only if that section is visible and nonempty. Private FAQ preview remains authenticated and excluded from public discovery.
- llms.txt includes published, non-noindex service detail URLs. This is an optional index, not an AI ranking requirement.

## Install & verify
Merge changed files at matching repository paths, then run `node scripts/test-search-ai-optimization.cjs` and `node scripts/check-release.cjs` with dependencies installed. Verify preview in a browser, save crawler preferences as admin, inspect `/robots.txt`, confirm anonymous `/faq` requests remain blocked, and inspect JSON-LD on About and Contact. Check sitemap and llms.txt. Commit/push only when the full release gate passes.

## Rollback
Revert the release commit. The settings/crawlerPolicy document can remain; the older robots route will not consult it, so check crawler preferences after rollback and avoid unintentionally re-enabling bots. No database records or professional information are deleted.

## Verification and remaining scope
Local mock tests: crawler rules, authorization, merge-only saves, failure behavior, public profile/contact schema, FAQ visibility guard; data-only, private FAQ and service-page regression tests. Local source contract audit: 241 TS/TSX files and 38 page signatures. Full typecheck, actual Next.js build, live Firebase, external crawler behavior and browser verification remain unverified (local dependencies missing). The full GEO content editor, dedicated AEO publishing workflow, entity/schema management UI, IndexNow, website-wide redirect manager, advanced local SEO and SXO are not included. No new dependencies or mandatory environment variables.

References: https://developers.google.com/search/docs/appearance/ai-features ; https://developers.openai.com/api/docs/bots ; https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
