# Consolidated UI/UX finish and footer marquee

Based on the supplied `Abdullah-Naveed-new-main.zip` plus the previously delivered Latest Source UI/UX Consolidated Update. This archive contains the cumulative changed/new files relative to the supplied baseline, not a full repository. It includes the previously integrated 04E GEO and 05A search updates. There are no new npm dependencies, data migrations or new environment variables for the UI polish itself. Existing IndexNow configuration requirements still apply.

## Footer

The existing 22-second loop is now 11 seconds (half the period, two cycles in the previous one-cycle time). Four equal copies and a minimum repeat width keep the strip covered; the animation travels exactly one repeat per cycle. At very wide screens/very short labels the repeat width can change to keep the strip full, so literal pixel speed can differ from twice the old pixel speed. The direction, configured text and accent are preserved. Empty copy hides the strip. Pause/resume and hover pause are available; reduced-motion visitors receive static text. Footer social buttons are 44px, and newsletter input uses configured footer foreground color rather than fixed white.

## Shared improvements

- Main landmark focus, anchor offsets and wrapping of long saved text. Navigation scroll frame cleanup and close on desktop resize.
- Mobile hero short-screen minimum height and role-label wrapping; reduced-motion timings for hero and section reveals.
- Larger public buttons, search filters and testimonial navigation. Existing testimonial data/privacy and video layouts unchanged.
- Contact and newsletter forms have a synchronous duplicate-submit guard, sending state, autocomplete, and improved narrow-screen layout. Existing send API stays unchanged.
- Admin content filters, record action buttons, mobile editor controls and preview landmark. Existing save/edit and unsaved-change logic preserved.
- Earlier shared navigation, 404/error, SEO, public search and admin updates included.

## Installation

Use the correct repository root. Before merging, commit or back up local work safely; do not commit secrets, build outputs or the ZIP. Extract the archive in a temporary folder and merge the included relative paths, replacing the changed source files. Merge `.gitignore` rather than discarding custom ignore rules. No installer is required. If the deployed source has changed since the supplied ZIP, inspect diffs before replacing files. Keep local environment files out of Git.

```bash
npm ci && node scripts/check-release.cjs
```

The gate includes `test-final-ui.cjs`, prior targeted regressions, full TypeScript check and Next build. Push/deploy only if the gate succeeds. Check preview and production pages at actual mobile/tablet/desktop widths, saved colors, actual logo/photo dimensions, text lengths, form submission, testimonial privacy, keyboard focus, search, and the editor. Test Safari/Firefox and contrast with the actual saved theme. Confirm Vercel production build and Firebase connectivity. No new environment variables for this UI patch.

## Verified locally

- 26/26 release-gate script checks passed when run individually with the available global TypeScript compiler. These are script checks, not the full gate/build.
- 266 TS/TSX files and 42 page contracts passed syntax/local import-export checks.
- 31/40 `test-*.cjs` scripts passed. The same nine legacy scripts already failed on the previous consolidated baseline (older mocks, outdated assertions or missing packages): about, blog-redesign, consulting, contact-redesign, filled-icons, home-polish, home-upgrade, training, work-page. No attempt to hide these failures or change their assertions in this update.
- Chromium isolated CSS/layout fixtures (not actual Next rendering): footer at 320/360/390/768/1024/1280/1440/1920/2560px, short/normal/long copy, 11s duration, track coverage at start/mid/end, pause/resume CSS state, reduced motion and signup sizing. Existing navigation/recovery/admin fixture checks passed at 320–1440px. Actual callback behavior checked separately using mock rendering in `test-final-ui.cjs`.
- `npm ci --offline` could not complete: zwitch@2.0.4 tarball unavailable in cache. Actual Next rendering, full semantic TypeScript check, production build, live Firebase, actual theme contrast and cross-browser/device testing remain unverified. Do not treat the patch as certification of 100% UI/UX completion.

## Rollback

Revert only the update commit if required. No database records have been written or deleted. The footer animation period can also be restored by changing 11s to 22s in `app/globals.css` while keeping the four-copy layout. Do not overwrite database or environment settings for a UI rollback.
