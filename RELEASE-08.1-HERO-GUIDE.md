# Release 08.1 — Mobile homepage hero and shared page hierarchy

Base: Release 08.0 full source. Apply this patch to that release only, or use the full archive.

## Changes
- Mobile homepage (<768px): replaces 9.5rem+ top spacing with 6–7rem header clearance; removes enforced minimum hero height; puts the portrait into normal flow with responsive height; improves role wrapping and reserves bottom clearance. Desktop portrait layering, text, photo settings, gradient and data are preserved.
- About, Consulting, Training, Activities, Work with me, Blog, Contact: shared hero padding, breadcrumb, heading hierarchy, intro/actions spacing, responsive 1-column / 2-column grid and charcoal/gold support panel. Existing right panel contents remain. About receives a breadcrumb and dark panel styling. Detail/article routes are not changed.
- Consulting page content and footer remain intact pending approval. No Firebase write, migration, dependency, or environment variable change.

## Verification
- 359 source syntax/import checks and 63 page contract checks passed (not full typecheck).
- 13 targeted mock/static regression scripts passed, including new shared page hero checks.
- CSS parsed with PostCSS.
- Chromium layout fixture at 249, 320, 375, 390, 768, 1024, 1440 CSS pixels passed for horizontal overflow, mobile portrait flow, and shared grid behavior. Fixture uses placeholder media and representative CSS utilities, not the running Next.js site.
- Full build not run: project dependencies absent. Actual saved copy, logo and portrait need live browser verification.

## Deploy
Extract matching files into the Release 08.0 repository, run `npm ci`, `npm run check:release`, deploy. Check the homepage and seven landing pages on phones and desktop. No change to admin, footer, booking links or database records.
Rollback: revert the patch commit; no data migrations to reverse.
