COURSES BULK UPLOAD — drag-and-drop patch

1. Back up your repository. Copy the app, components and lib folders into the website root (where package.json exists). Merge directories; do not delete existing files. Replace only app/admin/(protected)/content/[collection]/page.tsx.
2. This shared page was based on the GitHub blob 01a96bdd95a51245ca87fb5bda474452a4b95826 (already includes Services Bulk Upload). If you changed it later, merge the three CourseBulkUpload additions rather than overwriting your changes.
3. Commit the four code files and redeploy. No new package, installer, config or Firestore rules change is required. Existing read-excel-file/browser and lib/service-bulk-import.ts are reused.
4. Open /admin/content/courses and choose Bulk upload. Fill the separate Courses-Bulk-Import-Template.xlsx or CSV with your real course content. Do not upload the blank template itself. Keep row 1 as headers.
5. Review all rows, admission settings and the public publication confirmation. Import creates records only; no existing course is overwritten. New courses become public through existing Training logic. Blank admission status defaults to Closed, unless you change that setting. This release does not introduce course drafts, course images in spreadsheets, or export.
6. Verify the Training listing, one standalone URL, SEO metadata, and automatic icon. Re-import the same file to verify duplicates are skipped. Existing manual editing remains available.

Limits: 100 records per file, 1 MB, atomic Firestore transaction. IDs are deterministic for retry safety. Duplicate detection uses normalized titles, existing canonical slugs, and record IDs. Existing archived course records, if any, are skipped. The current recovery policy does not archive courses normally.

Validation: strict TypeScript compilation of the parser, 15 parser assertions, TS/TSX syntax checks of all four code files. Full project build, live browser upload, and Firestore transaction have not been run in this environment.
