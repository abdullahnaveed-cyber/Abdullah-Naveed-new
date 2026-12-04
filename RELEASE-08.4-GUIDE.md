# Release 08.4 — Footer and unified hero theme

Apply the cumulative patch over Release 08.0, 08.1, 08.2 or 08.3. All paths in the patch are relative to the repository root. No database writes, credential changes, or new npm packages.

Footer: retain four desktop groups, move configured social links under the original logo, keep contact details and one booking CTA together, separate newsletter preferences from legal links. Use #CC991D for social circles, footer background for glyphs. Remove the separate Pause/Resume control; retain the 11-second marquee and hover/reduced-motion behavior. Reduced-motion users see static text. The standalone animation control is intentionally removed per the approved design; do not claim full motion-accessibility certification. Bottom safe area is retained for floating widgets.

Seven main inner pages: shared charcoal surface (theme navy mixed with dark neutral), no gold gradient or extra consulting pseudo-gradient; one top-aligned responsive grid, one breadcrumb and heading rhythm. Existing images and page content stay intact. Shared selectors outrank individual page CSS regardless of stylesheet order. Detail pages and admin UI are unchanged by this release.

Tests: four UI regression/contract scripts, 360 TS/TSX syntax parses, CSS parse, placeholder checks, 70 Chromium CSS fixture cases (7 landing pages x 5 viewport widths x 2 stylesheet orders). The Chromium fixture is representative markup, not a deployed Next.js application or authenticated browser session. Full production build and real deployment rendering not verified.

Deployment: extract cumulative patch at repository root; commit all changed files, including app/ui-experience.css and components/layout/FooterMarquee.tsx. Confirm the deployment serves the new commit. Check /about, /consulting, /training, /activities, /work-with-me, /blog, /contact at desktop and mobile widths and inspect the footer. If a previous pause control still shows, confirm the exact deployed revision contains the updated component before clearing browser cache.

Suggested commit: `style: unify hero panels and declutter footer`
