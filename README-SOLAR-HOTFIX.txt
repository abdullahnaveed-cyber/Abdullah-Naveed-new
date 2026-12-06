SOLAR ICON LIBRARY — VERCEL BUILD HOTFIX
Target: Abdullah-Naveed-new, main, ba23438 (source markers verified).

1. Extract the ZIP. Copy package.json, tsconfig.json and the scripts folder into the repository root. Merge scripts; do not delete the existing scripts folder. Replace the two root configuration files.
2. Remove the old icon-library-patch/ folder from GitHub if possible. The new tsconfig excludes it even if it is left there. Do not upload .icon-library-backup-* directories.
3. Commit all four files together to GitHub. Vercel should run npm run build, as shown in the previous log. No additional npm package is needed and package-lock.json can stay unchanged.
4. The prebuild automatically applies the six source changes before generating the verified local Solar assets and running Next.js. Expected first log: Solar library hotfix: updated 6 source files. On an already-patched checkout: Solar library hotfix: already applied.
5. After successful build, go to Admin > Services > Edit > Media & appearance > Smart icon > Choose from library. Search camera, shopping, gallery and other Solar artwork. Save and reopen a service. Verify public icon styling and hover, as well as automatic icons and existing custom uploads.

The hotfix uses a text template, not an extra compilable TSX file. Old installer files and old backup folders are excluded from TypeScript. New backups are stored outside the project. The six source files are patched in the build checkout, not permanently committed by Vercel. To consolidate into the source repository later, run node scripts/solar-library-hotfix.cjs locally, review and commit the six changed files. Keep the installer while it is referenced by package.json; it is idempotent against the supported source. It stops if expected markers change, rather than silently modifying unfamiliar code.

Existing dependencies, Solar source verification, automatic matching, public/admin styles, existing records and custom uploads are preserved. Full library size depends on the verified upstream data and SVG sanitizer. No database changes are performed.

Verification: exact source markers checked in all six files at ba23438; installer syntax, first and repeat application on a representative fixture, and TypeScript exclusion of the old folder checked. Full Next.js build and live browser/Firestore verification require the actual deployment.
