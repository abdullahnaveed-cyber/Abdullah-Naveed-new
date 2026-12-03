# Priority update: Content management and testimonial moderation

Baseline: user's last uploaded full repository plus delivered UI, search and CRM/cookie patches. Live GitHub checkout and deployment have not been verified. This is a changed-files patch, not the complete Master Plan.

## Installation
Merge files into the repository root, preserving unrelated changes. This patch assumes the previous consolidated UI and CRM/cookie patches have been applied. Review the diff (particularly scripts/check-release.cjs if your version is different). Run `npm ci`, `node scripts/test-content-moderation.cjs`, `node scripts/test-testimonial-review-hotfix.cjs`, `npx tsc --noEmit`, and `npm run build` before committing. The existing full release gate remains available through `node scripts/check-release.cjs` when all prior test scripts are present.

## What changed
- Admin content list: select the current page and hide/unpublish selected posts, activities, testimonials, affiliations or certifications. Selection clears on filter/page changes. Confirmation in browser. Server action reauthenticates, validates explicit collection/ID allowlists and uses an atomic Firestore transaction. Activities also lose homepage featured status. No delete, publish, or duplicate operations. To restore visibility, use the existing individual edit form.
- Testimonial submissions: 25 records per page, previous/next and first page links. Stable document-ID order (not chronological), including older records without timestamps. Status tabs stay separate. No changes to approval or photo-consent handling. The public testimonial list is unchanged. Edits/review return to the first pending page as before. Records may change between reads if another admin reviews submissions.
- Removed misleading built-in content wording in empty lists.

## Verification
Mock tests: 137 submission fixtures, forward/back pagination and status isolation; authenticated bulk action, validation, rollback, original fields preserved. Existing testimonial review and data-entry-only regression suites passed. Local syntax/import checks passed (271 TS/TSX files, 42 page contracts). No full Next build or live Firestore/index/browser test was possible in this environment. No new npm dependency or required environment variable. If Firestore requests an index, follow its console error link and retry. No database migration.

## Not included
Full frontend/backend/SEO production verification, reusable media library, draft duplication, revision history, import/export, testimonial notifications/verification/video submissions/retention, and Automation Studio engine/builder/scheduler/logs remain outstanding. The previous cookie behavior and footer animation are not modified.
