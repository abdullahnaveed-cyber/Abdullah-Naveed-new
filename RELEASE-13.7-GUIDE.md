# Release 13.7 — Dynamic Page Studio (core implementation)

Baseline inspected: GitHub `abdullahnaveed-cyber/Abdullah-Naveed-new`, main tree b6fb859e9ce43f7545f82d348c21c9fe69f0492b. Next.js 15, Firestore, existing protected admin layout and FilledIcons. No package dependencies or lockfile changes. Existing routes, policy settings, and courses are retained. New pages are draft/noindex by default. Do not publish legal drafts until the placeholders and data practices have been reviewed.

## Installation (one-time deployment)

1. Back up the repo and Firestore; create a test branch (not production main).
2. Extract this ZIP directly into the repository ROOT (where package.json, app, lib and components live). Merge folders; do not replace entire folders. `examples/` is optional: keep the DOCX files on your computer and do not commit them if not desired.
3. In the repository terminal, run `node scripts/install-page-studio.cjs`. The installer checks the expected anchors in five existing files before editing and stores originals under `.git/page-studio-backup/`. If an anchor has changed, stop and review; it does not overwrite unknown code.
4. Run `npm ci` (if a lockfile is available), `node scripts/test-page-studio.cjs`, `npx tsc --noEmit`, and `npm run build`. Review `git diff` and test on a preview deployment before merging. The supplied test covers content policy validation, not Firestore or browser integration.
5. Use existing Vercel environment variables. Firestore collection `dynamicPages` and per-page `revisions` subcollection are created upon first save; no migration or new rules needed. Existing firestore.rules denies all client access; all writes go through requireAdmin and Admin SDK.
6. Deploy once. Open `/admin/page-studio` (Content management > Dynamic Page Studio). Subsequent edits and publication use Firestore and on-demand revalidation, not GitHub or a new build.

## How to use

Upload a DOCX, choose a template, verify content, title, handle, and SEO settings, preview, then Save draft. Publish only when satisfied. For Privacy Policy use slug `privacy`, and for Terms use `terms` (auto-mapped from standard titles). Existing canonical URLs `/privacy` and `/terms` remain unchanged. Published replacements override legacy settings; unpublishing restores the legacy legal content. General pages use `/pages/<handle>` to avoid existing route conflicts. To rename an existing handle, create a new page and use the existing redirect manager. Existing public course pages remain under `/training/<slug>`; Word imports using the course layout create standalone `/pages/` pages, not course enrollment records. The combined curriculum can be imported as a single overview; individual courses require separate files or content blocks.

## Implemented

- Client-side bounded DOCX reader; imports headings, paragraphs, bold, italic, lists, links, simple tables. Structured data validated again server-side and rendered with React, never raw HTML. 10 MB archive limit, 3 MB XML limit per entry, 180 KB stored page limit. Unsupported embedded images/footnotes omitted (warning shown). Requires a browser supporting DecompressionStream deflate-raw.
- Ten selectable template categories using shared responsive layout variants: legal with TOC, FAQ accordion, landing centered header, wide/narrow layouts. They are NOT ten independently designed page builders.
- Editable content blocks, run formatting, ordering, table editor, preview, admin-only draft/publish, separate live snapshot, unpublish and restore-to-draft revisions. Original DOCX stays on device. No automatic publication on import or saving a draft.
- Per-page SEO title, description, automatic canonical, OG/Twitter metadata via existing builder, noindex controls, sitemap integration, optional footer links. Search listing is a preview, not a guarantee of Google indexing. Site-wide NOINDEX overrides individual indexing.
- Five integration files are edited via installer, no changes to the existing icons/booking/admin authentication.

## Limits / future work

This is the core release, not the entire proposed advanced suite. No bulk import, media extraction/storage, drag-drop WYSIWYG, downloadable template library, scheduling, passwords, multilingual workflows, original Word storage, PDF/Word exports, page-specific analytics, schema editor, independent canonical override, AI SEO assistant or new Search Console integration. Existing SEO/redirect tools remain unchanged. No automatic migration of course data. List/sitemap query limit is 500 pages. Concurrent edits are last-save-wins; do not edit the same page in multiple tabs. Revision history displays the most recent 20 entries. No automatic revision expiry. Template layout inherits site header/footer. Full Next.js production build, actual Firebase writes, browser import and Vercel deployment have not been verified in the packaging environment.

## Preview QA checklist

- Sign out; confirm `/admin/page-studio` redirects to login and privileged server actions reject non-admins.
- Import provided policy document. Check heading levels, links, bullet lists and text. Remove placeholder dates and document metadata lines before publishing. Save draft and verify existing legal page remains unchanged.
- Create an unpublished new page; its public route must return 404. Publish, then verify its route, metadata, canonical and sitemap when indexing is enabled. Update draft; verify prior live version remains until explicit publishing.
- Unpublish new page; route returns 404. Restore old revision; verify it only changes draft. Publish revision if desired.
- Check footer links and existing privacy/terms fallback; check admin, booking, training, icon studio, calculator, SEO, redirects and responsive layout.
- Check site-wide preview NOINDEX, existing redirect rules, and mobile layouts. Validate actual content manually (DOCX styles and complex tables can vary).
