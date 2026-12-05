# Release 13.6 — Solar Icons and Icon Studio

## Apply
This root-relative cumulative overlay includes Release 13.1–13.5 fixes and the new Icon Studio. Extract and upload all files to the existing Release 13 repository root. Do not upload a nested repository directory or run the old consulting patch separately. No dependency versions, database rules, existing content records, or credentials are changed. Booking approval remains manual and the profit suite visibility remains controlled by existing settings.

## Icon behavior
All 74 ordinary semantic icon keys in the shared adapter use the public Bold Duotone and admin Line Duotone defaults when local Solar artwork is available. The existing custom content icon uploads, social/trademark artwork, rating stars (filled vs empty), and decorative hero illustration remain separate. Existing inherited color and dimensions are preserved unless explicitly overridden. The manager changes a semantic key throughout its selected scope, not an individual occurrence on one specific page.

Open `/admin/settings/icons` → select Public website or Admin dashboard. Search icon keys and locally available artwork. Save a global style, optional 6-digit hex color, size (12–48px), and hover lift/scale. Individual overrides take priority; restoring one key removes its override. Reset global appearance preserves individual overrides. Reduced-motion users do not receive the hover animation. Select Font Awesome (fallback) to return to the legacy glyphs. Existing social icon manager stays at `/admin/settings/social-icons`.

## Asset preparation — important
The ZIP includes 14 actual Solar SVG assets (7 names in both duotone styles) copied from the upstream collection. The build-time script `scripts/generate-solar-icons.mjs` prepares a larger curated library of up to 558 local style variants from the pinned Iconify Solar revision `2ae16bb229ca3e980fc6568310ffdeb2e7d5d63d`, Git blob `6c5dc41cc324ad8652856812c0b3ca2b582a8980`. The selected 74 semantic mappings have both primary styles upstream; six variants are absent for some optional styles. A bounded allowlist of SVG elements/attributes is applied before writing local SVG symbols. No external runtime icon service is used.

`npm run build`, `npm run dev`, the standalone build script, and the release gate invoke asset preparation. It uses a public, immutable upstream source at build time; if download or identity validation fails, it logs a warning and retains bundled assets and the legacy fallback rather than breaking deployment. The admin page reports available asset count and default scope coverage. This environment could inspect the source via GitHub but could not download the full raw file into the build container. Therefore the full asset preparation has NOT been executed successfully here. The source's selected 558 variants passed the same SVG-body validator through the GitHub connector. Verify the Vercel build log reports `Solar: 558 verified local icons.` and the two primary scope counts reach 74/74. If it reports a source unavailable warning, the site will use the bundled subset and fallback; this is not a complete Solar conversion. No npm dependency was added.

For a networked local build, `npm run icons:prepare` can prepare the full local assets before committing `public/solar-icons` and `lib/solar-manifest.json`. An exact pinned source JSON file can alternatively be passed to `node scripts/generate-solar-icons.mjs /path/to/solar.json`; its Git blob identity must match. `SOLAR_OFFLINE=1` skips the network and uses existing assets. Keep the SVG files and manifest together.

## Storage and security
The new isolated Firestore document is `settings/iconStudio`. Admin authorization precedes parsing and transactional write; public rendering only receives sanitized visual settings. Allowed keys, styles, sizes, motions, artwork names and colors are validated. A failed read uses safe defaults on public pages; the admin editor reports read errors instead of exposing a blank editing form. Existing Firestore access rules remain closed to browser writes. No live data modified by this release package.

## Verify after deploy
1. Check Vercel asset-generation log, successful Next build and live page rendering.
2. In public and admin areas verify glyph visibility, dimensions, currentColor, masks and mobile layout. Confirm star and social artwork unchanged.
3. Sign in as admin; open Icon Studio; save one replacement in public scope, verify public rendering and unchanged admin setting, then restore. Check color, size and motion with reduced-motion enabled. Check the global legacy toggle.
4. Submit a test booking and verify pending state, no confirmation/Meet email before approval, and no external provider bypass. Independently verify external booking links are disabled at the provider.
5. Confirm all eight calculators remain hidden unless explicitly published. Check consulting page and site editor.

## Verification boundaries
61 regression scripts passed (two icon tests used mocked React Icons bindings). 385 TS/TSX source checks and 68 page contracts passed; placeholder check passed. Full dependency-based typecheck and Next production build, real SVG browser rendering, authenticated Firebase persistence, external source retrieval in Vercel, and live email/booking behavior are not verified locally. Local source tests are not a production deployment certification.

## License
Solar artwork by 480 Design, CC BY 4.0, distributed via Iconify. See `public/icon-credits.txt` and the public footer credit link. Artwork is wrapped into local SVG symbols, recolored and resized; the original brand icon credits remain intact.
