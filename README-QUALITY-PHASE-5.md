# Website Quality & Stability — Phase 5

Base source inspected: `abdullahnaveed-cyber/Abdullah-Naveed-new`, tree `4842561534252529c0c6be0eea47b9e2f17bc321` (after Phase 4). This is a targeted source patch, not a full website backup or a production certification.

## Install
1. Back up the repository and Firestore, including `adminMedia`. A content-only export from the existing dashboard does not back up the new shared media collection.
2. Extract the ZIP. Merge `app/`, `lib/`, and `scripts/` into the repository root beside `package.json`. Replace matching files. Do not delete existing folders. No package, lockfile, or environment variable changes are required.
3. Deploy to staging first. Verify the media picker, image preview, download, usage scan, upload, rename and delete. Verify the website still displays existing images.
4. Test the new code using the commands below. Deploy to production only after staging succeeds.

## Private library shared storage
- New validated uploads use SHA-256 over the canonical image data URL. Identical images share one immutable data document in `adminMediaAssets/<sha256>`. Metadata and independent library IDs remain in `adminMedia`.
- The library picker API and private image route are preserved. Existing inline media entries remain readable. Click **Consolidate image** on a legacy entry to migrate it transactionally; no automatic migration runs during deployment.
- Deleting one library alias does not delete its shared asset or any copies already in public content. Orphan shared blobs are deliberately retained; automatic garbage collection is not included. Shared storage is Firestore-based, not Cloud Storage/CDN.
- Existing content fields still store image copies; this patch does not deduplicate images across courses, portfolio, certificates or public content. Two images with different compression or encoding are not identical. No public route exposes `adminMediaAssets`.
- Keep Firestore's existing deny-all browser rules. All shared image reads are server-side and the existing admin authorization gate is retained. The new storage increases read requests per shared image (metadata and asset), but avoids repeating stored bytes across identical library entries.
- **Rollback caution:** do not redeploy pre-Phase-5 media code alone after creating or consolidating shared assets. It cannot read metadata-only aliases. Restore the pre-upgrade Firestore backup together with the previous application or keep the new reader while reverting unrelated code. Export the latest data first to avoid losing later changes. Both `adminMedia` and `adminMediaAssets` need to be included in future full Firestore backups.

## AI discovery
`/llms.txt` now deduplicates services by stable ID, escapes single-line Markdown labels, excludes redirected section links, and includes links to existing public student projects when Training is indexable and enabled. The global noindex setting still disables the route. This does not change standalone page SEO policies or guarantee AI search placement.

## Acceptance commands (from repository root)
```sh
node scripts/test-quality-phase5.cjs
npm run build
npm audit --omit=dev
npm audit
npm run smoke:production -- https://YOUR-DOMAIN
node scripts/audit-quality-phase5.mjs https://YOUR-DOMAIN --json
```
For a preview with noindex enabled, add `--preview` to the audit command. The audit samples the main routes and up to 35 sitemap URLs and checks static HTML indicators, sitemap eligibility, canonical URLs, structured data syntax, private endpoint status, and response size/headers timing. It performs read-only HTTP GET requests; it does not submit forms, execute cron, authenticate, or edit data. The 500 KB/1000 ms thresholds are review budgets, not Lighthouse scores. The audit writes `quality-phase5-audit.json` when requested. Do not commit the report if it contains private deployment URLs.

## Manual release gates (not yet verified)
- Desktop and mobile browser rendering (320, 390, 768, 1280 and 1440px); white-hover icon contrast in every public module, hero portrait/name, card animation, reduced motion, testimonial movement and dialogs.
- Keyboard-only navigation, visible focus, contrast, zoom, meaningful alt text, menu and modal focus behavior, form labels/errors, screen-reader audit. HTML heuristics are not WCAG certification.
- Authenticated admin actions and live Firestore transactions, media backups/restore, duplicate imports and rollback, student project privacy, course drafts and booking approval. Use a test database or staging.
- Lighthouse/real browser performance and Core Web Vitals; inspect HTML/JS/image payload and Firestore billable reads. No measured speed gain is claimed here.
- Dependency audit against the actual lockfile; registry DNS resolution failed in the development environment, so vulnerabilities have not been assessed. Do not use `npm audit fix --force` blindly.
- Full CSP enforcement compatibility, penetration testing, complete public image storage migration and global design consistency remain separate work. Baseline CSP from Phase 4 stays unchanged.

## Tested here
41 offline assertions using actual shared-asset code, a simulated Firestore transaction store, the private media route, discovery policy, and audit HTML helpers. Seven TypeScript/TSX syntax checks passed. These are not full type-checks, integration tests or a Vercel build. No production data was modified.
