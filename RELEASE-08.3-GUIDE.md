# Release 08.3 — Footer polish and shared hero verification
Apply over Release 08.2. No dependencies, database changes or environment changes.
- Existing four-column desktop footer retained; two-column quick links, smaller gaps and responsive stacking.
- Exact #CC991D social circles and signup CTA, glyphs use configured footer background. Original logo and configured social links retained.
- Booking and contact links, existing privacy and terms routes added. Newsletter behavior unchanged; empty status region no longer occupies space.
- Marquee speed 11s, no pause/resume button, hover pause and reduced-motion static fallback retained. Bottom clearance retained for fixed controls.
- Consulting hero default copy refined; existing non-default CMS title and nonempty introduction preserved. Existing services and client testimonials are not reclassified or overwritten.
- Seven main landing pages share hero CSS; detail pages are not included.
- Tests: test-final-ui, test-shared-page-heroes, test-consulting, test-hero-reflow, test-ui-experience passed using globally available TypeScript and existing mocks/static checks. Production build and live browser not run.
Rollback: restore matching files from 08.2.
