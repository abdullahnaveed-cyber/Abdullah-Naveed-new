# Website Quality & Stability — Phase 2

Incremental source replacement patch for Abdullah-Naveed-new, main, following the Phase 1 update. Key Phase 1 files were verified against the current repository by Git blob hash (hero, site-motion controller and CSS, public content reader, Training page, Animation Studio admin page). This is not a deployed application.

## Installation
1. Back up your current branch and keep a rollback commit. Phase 1 must be installed first. It was present in the inspected main source.
2. Merge `app`, `components`, `lib` and `scripts` from the ZIP into the project root; replace `package.json`. Do not delete existing folders, package-lock.json, generated Solar assets, or previous hotfix scripts. No dependencies were added, removed or upgraded. The package script changes only affect preparation/testing commands.
3. Commit and deploy via your regular Vercel process. No manual command is required for normal deployment. If your repository has newer changes, merge affected files instead of blindly replacing them.
4. Optional locally: `npm run test:quality-phase2`, then `npm run build`.

## Animation Studio
Open `/admin/settings/animations`. Existing global switches and presets remain. New options: individual enable/disable for 11 page families (detail pages follow their parent family), mobile control for widths up to 640px, effect choice for four section categories (hero, headings, content cards, media/figures), 250–1400ms custom duration or 0 for preset, 0–150ms stagger delay, replayable illustrative preview. Existing saved settings normalize to backwards-compatible defaults; no data migration.

Master switch, reduced motion and page/mobile settings take priority over the new entrance/hover controller. Section effects are global by category, not arbitrary individually named sections on every page. Nested elements are not animated independently when the parent card already animates. Original home hero name/portrait retain a safe entrance even when scale/mask is selected. Preview is illustrative; default timing uses saved speed unless a custom duration is selected. Existing testimonial/footer marquee, legacy CSS interactions and Icon Studio motion are independent. No permanent hidden-content states or new animation dependencies.

## Design foundation and payload
Opt-in shared card tokens, card spacing, heading/body wrapping, border, focus outline, image zoom and hover contrast for the shared ServicesGrid, CourseCards/CourseCard, WorkCards and StudentProjectCards components. Existing brand colors, record links, course admission badges, enquiry dialog, watermark/credit and content unchanged. This is a reusable card foundation, not a wholesale redesign of every page or a complete universal icon audit. Training catalogue now passes a narrow public card projection rather than full course objects (overview, audience, outcomes and SEO fields stay on the server where needed). Phase 1 private topics exclusion stays intact. No media migration or full pagination included.

## Solar reliability
Existing `solar-library-hotfix.cjs` and pinned `generate-solar-icons.mjs` remain. Vercel prebuild, predev, and icons:prepare call a new wrapper which checks that each manifest entry has a local SVG file with the expected icon symbol, rejects malformed/duplicate manifest entries, and prints style counts. This is a structural integrity check, not cryptographic verification of each SVG. The original generator's SVG validation remains responsible for generated artwork safety.

Normal deployment retains the existing online generation/fallback behavior. The full pinned upstream source could not be retrieved in this environment (network/DNS unavailable); it is NOT bundled in this ZIP. To make generation independent of network in future:

- On your own machine, run `npm run icons:vendor` once. It fetches the exact upstream Git revision and checks its Git blob identity before storing `vendor/solar/solar.json`. The full supported source is then generated and checked against the manifest. Commit the verified vendor file and retain Solar's existing CC BY 4.0 attribution (480 Design / Iconify source metadata).
- Future Vercel builds automatically prefer the verified local file. Optionally set `SOLAR_REQUIRE_VENDOR=1` after committing it to reject missing vendor source rather than falling back to the network. Never set this before the source is present.
- `npm run icons:verify` checks existing assets without network. Self-host build script is left unchanged; use `npm run icons:prepare` before self-host packaging if offline preparation is required.
- If network generation fails and only the 14 committed fallback assets are available, the full Solar library is still not available. A valid fallback catalogue can still build; inspect the printed counts. Existing local icon fallback remains.

## Tests performed
- 22 policy and isolated Solar fixture checks, including malformed inputs, old settings defaults, invalid effect, duplicate form value, missing/invalid SVG, duplicate manifest and corrupt vendor rejection.
- Strict standalone TypeScript check of motion policy. Syntax-only transpilation of 10 TS/TSX files. CSS parsing and JavaScript syntax check.
- 5 Chromium CSS fixture assertions: dark gold hover, white SVG foreground, explicit scale effect, inactive controller and reduced motion.
- Full dependency-resolved Next.js build, real Firestore setting persistence, browser rendering across all pages, vendor generation from the real upstream file, and live SEO/security/performance verification were not performed.

## Acceptance after deploy
- Save a test Training page OFF override, visit Training and one course detail; other enabled page families should retain new motion. Re-enable. Toggle mobile and reduced motion. Test duration, effect and stagger on a visible card. Hero name and portrait remain layered, with no triangles.
- Check dark gold/white service hover and focus with manually selected Solar icons; test course enquiry, student credit and portfolio links. Test mobile viewport overflow and long titles.
- Inspect Vercel Solar logs for asset counts. Vendor locally if full offline preparation is needed.
- Test Phase 1 course visibility, revision recovery and student archive before publishing new data.

## Remaining scope
Whole-import rollback with concurrent-edit guards and privacy-safe restore, comprehensive media management/storage migration, manual course draft creation and deletion recovery, site-wide database pagination, complete individual section/page choreography and all remaining public/admin design components, enforced CSP after staging tests, dependency vulnerability assessment, end-to-end booking and provider checks, Search Console and live Lighthouse/production QA. These are not included in Phase 2. No live data changed and no GitHub branch was modified.
