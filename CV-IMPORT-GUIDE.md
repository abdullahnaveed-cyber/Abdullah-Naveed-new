# One-time CV data import

Prerequisite: the Dynamic CV update (including CV Manager) is installed. Merge the files in this ZIP into the project root, keeping the folder structure. No new dependency or environment variable is needed for this import feature. If the preceding Dynamic CV update is not yet installed, install it first, run npm install, and commit its updated package-lock.json.

1. Back up Firestore before importing. Commit/deploy the merged source files to Vercel.
2. Sign into your existing admin account. Go to CV Manager > Import CV data (or open /admin/cv/import).
3. Expand the preview groups and review the record details. New records will become public on the appropriate website sections. Existing records are skipped rather than merged or overwritten. Existing website fallback roles are also carried over when the database roles collection is empty, to avoid losing current website content.
4. Leave the optional profile text and old 1,000+ student milestone unchecked unless you want those original CV values. No contact, full address, portrait, or settings are imported. Add certificate images and verification links manually when available.
5. Confirm and click Import missing records. Review the result; then check About, Selected Work, CV Manager > Preview PDF. If PDF download was disabled, use CV Manager settings to enable it if desired.

The import uses the supplied two-page resume, not a generic arbitrary-PDF uploader. Experience (10), education (3), named certification/training entries (14), expertise (10), achievements (3, one optional), projects (3), technical skill groups (5). The number actually added depends on existing Firestore records. The import does not create separate activity entries because the resume does not provide complete event dates, images and other details. Exact normalized duplicate matching and selected aliases are supported; different spellings or substantially different titles may need manual review. Existing matching records are never enriched automatically; update them in their existing content forms if needed.

Run `node scripts/test-resume-import.cjs` after npm install to test the data and duplicate logic, then `npm run build` before deploying. Source transpilation and mock logic checks were run; live Firestore, complete Next.js build and browser checks were not run in the authoring environment.
