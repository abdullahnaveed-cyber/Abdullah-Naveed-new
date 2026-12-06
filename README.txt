COURSES + SERVICES BULK IMPORT — DUPLICATE UPDATE PATCH

Installation: merge app/, components/, lib/ into the root of Abdullah-Naveed-new. Replace four existing files, add one new file. Do not delete existing folders. No dependency or config changes. Commit to GitHub and deploy. This patch is based on the existing service/course importers verified against main on 2026-12-06. Back up Firestore content before using replacement.

Admin routes: /admin/content/courses and /admin/content/services.
1. Choose existing Excel/CSV sheet, review preview.
2. Select Update existing (default), Skip existing, or Replace supported spreadsheet content.
3. Confirm publication for courses and the destructive blank-field warning for replacement; then import.

Matching: normalized title OR current URL handle, not fuzzy title matching. If keys identify different records, or multiple rows identify the same record, those conflicts are not imported. Existing archive IDs and matches are protected. New records are created in every mode. Already identical records are skipped. Existing document IDs and URLs stay stable; legacy course URLs are made explicit when necessary. URL handles in the spreadsheet apply to new records only.

Update: writes non-empty supported text fields. Replace: writes all supported text fields, including blanks or omitted optional columns, which clear old values. Both preserve existing publication/admission status, icons, images, order, rich editor content, and any fields outside the supported spreadsheet schema. Services support title, short description and SEO fields/tags only; Courses additionally support duration, overview, audience, learning outcomes, class format and private topics. Rich editor content is not replaced by a spreadsheet upload. Existing data outside those fields is not altered. No rollback UI or snapshot history is added in this patch. Existing visibility defaults for new services and explicit publication confirmation for new courses remain unchanged.

Testing: strict TypeScript check of shared pure policy; 17 policy/validation checks, five syntax checks, seven mocked server-action tests. No real Firestore transaction or Next.js production build was run. Run npm run build in your repository or check Vercel deployment, then test with a small sheet before importing all records.
