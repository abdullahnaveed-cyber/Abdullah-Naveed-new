FULL SOLAR ICON LIBRARY PATCH — Abdullah-Naveed-new

1. Extract this ZIP. Keep the extracted folder together (the script needs SmartIconPicker.tsx).
2. Copy the folder icon-library-patch into the website root (where package.json is).
3. Open terminal at the website root and run:
   node icon-library-patch/apply-icon-library-patch.cjs
4. Run:
   npm run icons:prepare
   npm run build
5. Check the build output for Solar: ... verified local icons. The existing generator downloads the pinned, hash-verified upstream source and retains SVG safety checks. If the download fails, only previously bundled assets are available. Retry with network access before deploying.
6. Verify Admin > Services > Edit > Media & appearance > Smart icon > Choose from library. Search camera, gallery, shopping or marketing; select a Solar design, save, reopen, and check the published page. Verify an existing Automatic and Custom upload icon still works.
7. Commit the six modified files. For reliable offline deployment also commit the generated lib/solar-manifest.json and generated public/solar-icons/ assets (if ignored, explicitly add them). Do NOT commit the .icon-library-backup-* folder or installer directory. Existing Vercel build also generates assets via prebuild if npm run build is used.

The script validates source markers before writing and creates a timestamped backup of changed files. It refuses unexpected source markers rather than blindly modifying them. Restore the backed-up six files to undo source changes; keep generated SVG assets if already referenced by records. No database migrations or extra dependencies.

Changes:
 scripts/generate-solar-icons.mjs — include every supported upstream design/style, retain hash and safe SVG validation.
 lib/icon-studio-policy.ts — allow all manifest-backed artwork in Icon Studio.
 lib/smart-icons.ts — accept solar:<name> alongside the unchanged semantic catalogue.
 lib/admin-collections.ts — allow the new choices in server-side select validation.
 components/icons/SmartIcon.tsx — render record-level artwork using global theme style/color/size/motion. Legacy theme uses existing semantic fallback; missing exact style uses another available Solar style. Explicit record-level Solar artwork takes precedence over semantic replacements.
 components/admin/SmartIconPicker.tsx — search/filter/count/pagination, 60 choices per page; retain automatic and custom upload modes.

NOTE: Existing content is not changed until a record is edited and saved. Available icon count depends on successful generation and SVG safety checks. Browser/live database and full Next.js build must be verified in your checkout. This patch does not change icon auto-matching rules or unrelated menus/hover styles.
