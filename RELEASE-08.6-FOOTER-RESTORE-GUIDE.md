# Release 08.6 — Restore original footer

Base: Release 08.5. Restore the original Release 08.1 footer layout and spacing: logo, single-column quick links, email and phone, newsletter followed by social links, and original legal line. The extra footer booking CTA and other later layout additions are intentionally removed. All saved settings, social URLs, newsletter feature flags and submission logic remain intact. The old footer height/spacing is restored as requested.

Only the requested visual exceptions remain: social circles are #CC991D, their symbols match the configured footer background (including hover/focus), and the Pause/Resume control is removed from the markup. The marquee retains its original typography and 11-second speed, desktop hover pause and reduced-motion static alternative. No change to hero gradients, other page content or admin UI. Removing the persistent pause control reduces manual motion control; no full accessibility certification is claimed.

## Deploy
- Footer patch: apply over Release 08.5.
- Cumulative patch: apply over Release 08.0 if any of the 08.1–08.5 changes were missed. Copy matching files into the repository root; preserve existing environment variables.
- Commit: `fix: restore original footer and retain gold social icons`
- Deploy the commit to production. Verify the rendered HTML contains `data-footer-release="08.6"` and no legacy marquee control:
  `node scripts/verify-footer-release.mjs https://itsabdullahnaveed.vercel.app`

## Local checks
Passed: footer layout contracts, final UI regression, shared hero contracts, UI experience contracts, placeholder checks, filled-icon mock test. Real React Icons exports, full Next.js build and deployed browser rendering are not verified in this environment. No new dependency or database migration.
