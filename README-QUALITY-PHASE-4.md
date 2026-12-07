# Website Quality & Stability — Phase 4

Target: Abdullah-Naveed-new, main tree `b4cd46d88655146de56e35a040cb46999931c8db`. Install after Phases 1–3. This is a source patch, not a complete application or a production deployment.

## Installation

1. Back up the existing branch and Firestore data. Test with a staging deployment and a separate Firebase project where possible; a preview connected to production Firestore can still modify production content.
2. Extract the ZIP. Merge `app`, `components`, `lib`, `scripts` and `next.config.mjs` into your existing project root beside `package.json`. Replace matching files only. Do not delete existing directories. If you edited any matching file after the reviewed tree, merge those changes manually.
3. Commit and deploy using your existing workflow. No new packages, mandatory environment variables, database migration, new Firestore indexes or standalone setting changes are intended. The existing build configuration and integrations are retained.

## Public and admin database reads

- Public service, FAQ, work, affiliation, problem, batch and testimonial readers now request specific fields rather than entire records. Service and page-specific FAQ queries use the existing positive visibility flags at database level; legacy ordering remains unchanged.
- The generic content manager reads the fields needed for its list; full edit forms still use complete records. Courses show private draft/public status. Existing import/history/recovery links are available directly on Courses and Services.
- Choose **Use database pages** on supported content lists to fetch up to 40 records per page (plus one look-ahead). The paged mode orders by document ID. Search, selection, filters and CSV export apply to the current database page only; choose **Show all records** to work across the collection in the original display order. Activity Photos uses paged mode by default; Testimonials keeps the full metadata view for accurate global ratings and visibility counts. Activity thumbnails and problem custom icon fields still contain image data where needed.
- These changes reduce unnecessary field transfers. They do not guarantee lower document-read billing for every list or eliminate all full-collection scans.

## Course image delivery and privacy

- Uploaded JPEG/PNG/WebP covers are delivered through `/api/course-image/[id]` rather than embedding their full base64 strings in the public catalogue payload. Existing valid HTTP(S) and local absolute-path cover URLs are retained.
- The endpoint checks the current course visibility on every request, validates size and image signature, returns the original bytes with a correct content type and `nosniff`, and uses `private, no-store` plus same-origin resource protection. Hidden, deleted, invalid and missing records return 404. The course list displays the existing icon fallback if an image fails to load.
- Existing images remain stored in their Firestore records. No migration, resizing, CDN cache, central media reference conversion, or storage deletion is performed. A separate cover request can add a Firestore read; this prioritizes smaller HTML/RSC payloads and privacy, not a guaranteed reduction in overall cost. No-store cannot revoke images a visitor already downloaded. Real image decoding and full-browser behavior still require staging verification.

## Media usage inventory

Open **Media Library → Find usage** on an image. Choose one supported collection and scan page by page. Each scan checks ten records (plus one look-ahead), comparing exact stored image strings. Matched records provide edit links and field names. The feature is private, read-only and does not modify or remove any image. Cropped, recompressed, embedded rich-editor, externally hosted, historical and unsupported-field copies are not reliably detected. No matches does not establish deletion safety. Central shared storage is not included; existing copy-based behavior remains unchanged.

## Security headers

An enforced, narrow baseline CSP adds `base-uri 'self'; object-src 'none'; frame-ancestors 'self'` without introducing a restrictive script policy. The previous opt-in CSP report-only mode remains available. Existing headers and integrations are retained. Private media responses also receive same-origin resource protection. This is defense in depth, not a complete XSS prevention policy or security certification. If a verified legacy object embed is incompatible, set `CSP_BASELINE_DISABLED=true` temporarily and redeploy while investigating. Do not disable other safeguards. Verify admin editing, video, maps, authentication, analytics and other integrations on staging.

## Tests and production audit

Run after installing the repository's existing dependencies:

```
node scripts/test-quality-stability.cjs
node scripts/test-quality-phase4.cjs
npm run build
npm audit --omit=dev --audit-level=high
node scripts/audit-quality-phase4.mjs https://YOUR-DEPLOYED-DOMAIN --json
```

The last command is a read-only HTTP audit; it writes `quality-phase4-audit.json` locally. It checks public page HTTP responses, basic title/main landmarks, baseline headers and missing/private media routes, and records decoded HTML size, response-header timings and image-reference counts. Hidden or missing optional pages are marked REVIEW. It is not a browser accessibility test, Lighthouse run or authenticated production verification. A deliberately disabled baseline CSP is reported as a failure. Use your actual deployment URL, not the placeholder above.

Local validation performed: 55 Phase 4 assertions with mocked Firestore and actual course-image handler, 23 previous Phase 1 regression assertions, syntax transpilation of 10 TypeScript/TSX files, strict compilation of three pure policies and JavaScript syntax validation of the audit utility. Registry/network access was unavailable, so dependency vulnerability results are not established. A full Next.js build/typecheck, live Firestore, deployed HTTP audit, real-browser/accessibility testing and measured performance comparison were not performed here. No claim of production readiness or a specific speed improvement is made.

As noted in Phase 3, the old `scripts/test-remaining-development.cjs` expects courses not to be recoverable. If you run that legacy suite, adjust its course-recovery expectation to `true` to reflect the intended Phase 3 behavior. No automatic change to that legacy test is made here.

### Before production release

- Publish a test course with a valid cover, verify its public catalogue and detail, then move it to draft and verify the direct cover URL returns 404. Restore and explicitly republish if desired.
- Test a >40-record collection, page navigation, full-list search/export, activity thumbnails and testimonial counts. Test actual Firestore permissions and query behavior.
- In Media Library, scan a known copied image and verify matching record links. Confirm unauthorized preview/download and usage pages are blocked.
- Check console errors, mobile navigation, keyboard operation, reduced motion, forms, account login, payments/integrations if configured, SEO and browser accessibility. Compare Lighthouse/real-user metrics before and after using the same environment. Review dependency advisories and resolve them with compatible, tested upgrades rather than forcing an unreviewed audit fix.
