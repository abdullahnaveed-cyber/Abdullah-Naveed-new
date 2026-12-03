# Release 04E — Page GEO/AEO Content and Scheduled IndexNow

## Scope
Requires deployed releases through 04D. Adds an independent admin page at `/admin/seo/geo`, eight public main-page content sections (Home, About, Consulting, Training, Activities, Work With Me, Blog, Contact), and an optional daily notification worker for changes made in this editor. The editor does not import private FAQs, populate sample content, change metadata, or replace existing page content. No new package or credentials beyond the optional settings below.

Each page has one saved section, initially empty and unpublished. Enter your own heading, expert summary, takeaways, Q&A and HTTPS references. Publishing or unpublishing affects the whole section; there is not a separate unpublished revision of a currently live section. The UI status is the section's publication preference, not a guarantee that a parent page is public. A page's existing visibility/noindex and routing remain authoritative. Content is rendered visibly in server HTML; no new FAQPage schema is injected into pages already carrying FAQ schema, and there is no claim of search ranking or AI citations. Existing service-level GEO content remains unchanged. Filtered archive views may also display their parent page's section. Private FAQ/CV/legal/admin routes are intentionally excluded.

## Install in your current GitHub Codespace
1. Commit your known-good Release 04D first, or create a branch. Extract the ZIP into the project root. This patch contains only new files; it does NOT ship replacements for existing public page files, `vercel.json`, or your lockfile. The available local source was reconstructed from previous archives, so the installer targets your actual checkout.
2. Run `npm ci` if dependencies are not installed. Then run:

```bash
node scripts/install-release-04e.cjs --check
node scripts/install-release-04e.cjs
node scripts/test-geo-publishing.cjs
node scripts/test-discovery.cjs
node scripts/check-release.cjs
```

The installer checks all eight server page functions and their JSX return structure, the Release 04D admin navigation link, and the existing cron JSON before any writes. It inserts an import and one JSX component per page, adds the admin link and merges a daily cron entry without removing the blog cron. It is idempotent. If it stops due to a changed page shape, do not overwrite that file with an old archive: manually import `PublicGeoSection` from `@/components/seo/PublicGeoSection` and insert `<PublicGeoSection pageKey="..." />` inside the normal public page JSX root after its existing content, and add a link to `/admin/seo/geo` in optimization navigation. Use the exact keys from `lib/geo-policy.ts`. Merge the cron entry `{"path":"/api/cron/indexnow","schedule":"0 5 * * *"}` in `vercel.json`. Review `git diff`, run tests again, and deploy only after the full build passes. The installer writes sequentially after preflight; use Git to review/revert any partial I/O failure.

## Optional automation setup
Publishing queues changed public sections regardless of whether automation is enabled. In Vercel Production environment only, keep `NEXT_PUBLIC_SITE_URL` and `INDEXNOW_KEY` from 04D and deploy the matching public root key text file. Set `INDEXNOW_AUTO_ENABLED=true` and ensure the existing `CRON_SECRET` is a strong secret configured in Vercel. Redeploy. Check the project cron schedule and plan allowance. The added cron runs daily during the 05:00 UTC hour (10:00 PKT); execution time is not guaranteed. Set `INDEXNOW_AUTO_ENABLED=false` and redeploy to pause sends while retaining pending revisions. Manual IndexNow from 04D remains available.

The worker checks the production configuration, current public sitemap, strict page indexing and page visibility, and enabled redirect sources. Only supported same-origin canonical main URLs are submitted, never the actual text or private records. Each page has one pending revision; unchanged saves and edits to an unpublished draft create no new notification. Unpublishing a formerly live section queues a notification of the parent page change, not a deleted-URL submission. Hidden/noindex/redirected URLs remain blocked until eligible. Manual and automatic submissions share a 60-second transaction cooldown. Network failures and non-200/202 statuses retain pending changes for the next scheduled run; 202 means key validation pending, not a confirmed index. A revision comparison prevents a concurrent new edit from being marked as sent. In case of a process crash after provider acceptance but before database acknowledgement, the next run may resend a URL. IndexNow notifications are best effort and do not guarantee indexing. Other content editors (services, posts, courses, etc.) and deleted URL notifications are not automatically hooked up by this release; use manual IndexNow for current eligible URLs.

Storage: one document per page in private `geoPageContent` collection; it is created on first save. Existing Firestore rules deny browser SDK access. Keep them deployed. Only server-side authenticated actions can save; the public component returns published text only. `settings/indexNowSubmission` is reused for rate protection.

## Live verification checklist
- Sign in, open Search & AI Optimization → GEO content. Save a draft and verify it is absent from public page HTML. Publish your actual content and check desktop/mobile, then unpublish and check it disappears.
- Check all eight pages and existing homepage, courses, service detail, testimonials, private FAQ and admin pages. Existing CSS and forms should remain intact.
- Verify the actual key file and manual IndexNow before enabling scheduled sends. Review queue status and Vercel cron logs after a real run. Do not paste CRON_SECRET or Firebase credentials into chat.
- Try a noindex page and ensure it stays out of sitemap and the queue remains blocked. Check existing blog cron continues running.

## Rollback
Disable the automation environment variable and redeploy. Revert the Release 04E commit (including inserted JSX, admin link, cron entry and new files). Existing records remain untouched; new GEO content docs remain private. No database deletion is required. If restoring an earlier release, the new sections will not render.

## Validation
Offline mock tests cover authenticated saving, draft privacy, unchanged saves, revision safety, hidden/noindex/redirect exclusions, cooldown, provider 200/202/429 and network retry, cron auth, and integration script idempotence. Existing discovery and redirect tests passed. New TS/TSX syntax checks and isolated policy TypeScript check passed. Full project build, deployed Firebase rules, real browser rendering and provider/cron execution were not verified here because the local source was reconstructed and dependencies are unavailable. No data migration or sample professional information was added.
