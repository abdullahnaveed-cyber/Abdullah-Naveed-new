# Website Quality & Stability — Phase 3

Target repository: Abdullah-Naveed-new, main tree `bb89d81faf2c301372a10256a6eb5c0da29ff972`. Phase 1 and Phase 2 are required. Replacements were prepared against the reviewed current source; existing image, icon, testimonial and page layouts are retained.

## Install

1. Back up your database and GitHub branch before making content changes. Keep a copy of the current working deployment.
2. Extract this archive. Merge **app**, **components**, **lib**, and **scripts** into your existing project root, beside package.json. Replace the matching files. Do not delete any existing directories or copy a temporary patch folder into the project.
3. Commit the files and redeploy with Vercel. No new dependencies, package.json changes, installer, environment variables or database migration are required. The new batch collection is created only when an actual import succeeds. If you changed one of these files after the reviewed repository version, merge those changes instead of blindly replacing it.
4. First test on a staging/preview deployment with a separate Firestore database. A Vercel preview using the production database can still modify real data.

## Import history and rollback

- Open **Courses** or **Services** and click **Batch history & rollback**, or use `/admin/import-history`.
- A successful import with at least one changed record creates a private batch entry in `contentImportBatches` in the same Firestore transaction. Existing per-record revision backups remain in `contentHistory`.
- All three existing modes (skip, update, replace) remain available. No-op imports do not create empty history entries.
- Rollback requires explicit confirmation. It compares the import marker, server timestamp and Firestore document update time for every affected record. Any later edit, publication change, deletion, missing revision or existing archive blocks the whole batch; there is no partial rollback.
- Newly created records are moved to `contentTrash`. Updated records are restored to their previous snapshot **as private drafts**, preserving the current URL handle. Course admissions are closed, and services are hidden from all public locations and indexing. The just-replaced version is also recorded in revision history. Review and explicitly publish again if desired.
- This feature cannot reconstruct the grouping of imports performed before installation; those retain the existing individual revision recovery.
- To stay below Firestore request/document limits, rollback refuses a batch if a snapshot exceeds 800,000 encoded JSON bytes or combined current/previous snapshots exceed 5 MB. Split large imports or restore records individually. No automatic purge is added. Backups include existing media and private course content; their storage usage can grow. Firestore rules remain deny-all for browser clients.
- The document-version guard is intentionally conservative: if Firestore does not confirm the original version, rollback refuses the action. Actual Firebase integration has not been exercised here.

## Courses: manual private drafts and recovery

- `/admin/content/courses/new`: the existing Add course link now opens a private-draft creation form. Enter title, summary and optional URL. After creating it, the full existing editor opens. Existing public course records are not migrated or hidden.
- `/admin/course-visibility`: use Publish or Move to draft, and open all revisions or import revisions.
- `/admin/recovery`: courses are now included in the existing recovery policy. Manual edits through the existing editor save revisions; the existing record removal action archives the course instead of permanently deleting it. Restore keeps the course private, closes admissions and checks for duplicate URLs. Restoring a revision preserves its current stable URL. The existing legacy admin save API remains admin-only; this change redirects the normal new-course UI through the dedicated draft action rather than changing every generic content workflow.
- Do not expect recovered records to republish automatically. Existing draft and import publication controls remain independent.

## Media Library

`/admin/media` now includes thumbnails, private full-size preview, download, rename, reference alt text, case-sensitive name-prefix search and 20-record server-side pages. Preview and download use `/api/admin/media/[id]`, require an active admin session and return no-store responses. Invalid/non-admin requests return 404. The existing content form image picker API is unchanged.

Media remains copy-based. Rename/delete in the library does not update or delete published copies, and reference alt text is not automatically copied to public image markup. Global image usage tracking, shared storage migration and automatic deduplication are not included. No existing media is migrated or modified by deployment.

## Named animation rules

Open `/admin/settings/animations` → Individual named sections. There are 25 named-section controls across Homepage, Training, Consulting, Work With Me and About. Choose category default, off, fade, slide, scale or mask. Master OFF, page OFF, mobile preference, reduced motion and disabled category take priority. The existing marquee, forms, legacy CSS hover rules and Icon Studio remain separate. Existing settings with no named overrides are unchanged.

## Local validation

- 65 offline assertions passed using actual current import actions/parsers and simulated Firestore/admin sessions, with a private media route fixture. Includes successful rollback, later edit conflict, injected commit failure, duplicate course URL, private restoration, no-op imports, media authorization, named motion normalization and validation.
- 22 TypeScript/TSX source syntax checks and strict compilation of the five pure policies passed.
- Run the new tests in the complete repository after installing its existing dependencies:
  `node scripts/test-quality-phase3.cjs`
- The previous `scripts/test-remaining-development.cjs` has an old expectation that courses are not recoverable. If running that legacy suite, change `assert.equal(rec.recoverable('courses'),false);` to `assert.equal(rec.recoverable('courses'),true);`. That is an intentional behavior change, not a production build requirement. The old test file was not replaced in this archive.
- Full Next.js type checking, Vercel production build, real Firestore transaction testing, browser integration and dependency vulnerability scanning have not been performed. The new regression tests use mocks, not actual production services.

## Required post-deployment checks

1. On staging, create a private course, add cover and SEO, verify it cannot be visited publicly, publish explicitly, then archive and restore as draft.
2. Import a small file containing one changed course and one new course; verify batch history; roll back and verify restored previous text and draft status. Repeat with a later manual edit and verify rejection with no changes. Test services separately.
3. Upload an image to Media Library, verify preview/download as admin and 404 without admin session, edit name/alt text, and select it in an existing content form. Confirm removing the library copy leaves the published image copy intact.
4. Change the individual Training catalogue effect, save and refresh public site. Confirm other sections keep their previous effects. Test reduced-motion and mobile controls.
5. Run the existing project production build and regression scripts. Check console and Firestore errors; do not roll out to production until these pass.

## Still open

Whole-site server pagination and search indexes for existing modules, centralized media storage/usage references, remaining offline Solar source preparation (Phase 2), expanded design-system migration, enforceable CSP, dependency security audit and full live performance/accessibility/cross-browser/end-to-end QA. This archive is a targeted Phase 3 feature patch, not certification of complete production readiness.
