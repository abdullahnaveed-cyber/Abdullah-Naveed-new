SERVICES BULK UPLOAD PATCH
==========================
Target: Abdullah-Naveed-new (Next.js / Firebase)
Based on the inspected main-branch Services content page (blob 2ceb6567019fd547a66265b8d1ce08ae4ac50402).

INSTALL
1. Back up your current repository, or commit all current changes first.
2. Extract the ZIP. Copy the app, components and lib folders into the existing
   project root (the folder containing package.json). Merge folders; do NOT
   delete existing folders. Replace only the supplied page.tsx file.
3. Existing read-excel-file 9.2.0 dependency is reused. No package.json changes.
4. Run npm install (if needed), then npm run build. Deploy only if build passes.
5. Push the four files to GitHub and verify the Vercel deployment.
6. Open /admin/content/services and click Bulk upload.

FILES
NEW      lib/service-bulk-import.ts
NEW      components/admin/ServiceBulkUpload.tsx
NEW      app/admin/(protected)/content/service-import-actions.ts
REPLACE  app/admin/(protected)/content/[collection]/page.tsx

If your collection page changed after the inspected version, instead of
replacing it, add the ServiceBulkUpload import, the services-only Bulk upload
header link, and the services-only component render from the supplied page.

IMPORT
Choose the supplied services spreadsheet or CSV. Header row is required.
1–100 rows per file, maximum 1 MB. Required headers: Service, Short description.
Optional: URL, Meta title, Meta description, Suggested focus keyword (metrics: Not verified).
The keyword is stored in the existing admin tags field, not a meta keywords tag.
Preview and choose visibility before clicking Import. All publication checkboxes
are off by default. The Work With Me, Consulting, standalone and indexing options
are independent (indexing requires standalone publication).
Existing/archived title, URL or record-ID matches are skipped, not updated.
Icons are not explicitly assigned: existing SmartIcon resolution is retained.
The final standalone URL follows the existing /services/slug~stable-id contract.
The supplied sheet contains short descriptions; full service content is not generated.
No database rules or schema migration is required by this patch.

VERIFICATION
Strict TypeScript compilation of standalone validation module passed.
CSV parser validated all 40 supplied records and original CSV without URL column.
Excel cells extracted via openpyxl produced the same validated records.
Duplicate, invalid URL, oversized description, quoting and multiline checks passed.
All four source files passed TypeScript syntax transpilation.
Full Next.js build, browser workbook reading, authenticated Firestore transaction
and production deployment have not been run in this environment.

ROLLBACK
Revert the patch commit to remove the upload UI and server action. Services already
created are not automatically deleted on code rollback. Review/archive them in the
existing admin recovery workflow if needed.
