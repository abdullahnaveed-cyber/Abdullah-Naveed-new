# Release 14.1 — Consulting Cards & Footer Icon Contrast

Base: `main` at `d75d8da3d3f1673ae6cbb6ef8f165d29f7e4acfa`.
Branch: `fix/consulting-cards-footer-icons`.

## Changes
- Adds a scoped consulting process-card treatment: distinct charcoal surfaces, visible borders, rounded corners, depth, readable typography, and a restrained gold top accent.
- Strengthens the three process-step icon badges in their normal state and gives hover a clear gold surface with a dark glyph.
- Preserves the existing consulting copy, IDs, anchors, booking CTA, editable content, icon mappings, and card order.
- Forces footer social glyphs to a high-contrast dark color on the existing gold social buttons. This specifically prevents a public Icon Studio color override from making the icon blend into its button. The existing brand icon artwork and admin settings remain unchanged.
- Adds a reduced-motion override; no dependencies, environment variables, Firestore schema, or data migrations are added.

## Files
- `app/layout.tsx` — loads the scoped contrast stylesheet after the existing global styles.
- `app/ui-icon-contrast.css` — consulting-card and footer-icon styles.
- `scripts/test-ui-icon-contrast.cjs` — static regression assertions.

## Test
From the repository root:
```bash
node scripts/test-ui-icon-contrast.cjs
node scripts/test-consulting.cjs
node scripts/test-footer-hierarchy.cjs
node scripts/test-smart-icons.cjs
node scripts/test-social-brand-icons.cjs
node scripts/test-universal-icon-studio.cjs
npx tsc --noEmit
npm run build
```

## Full-site acceptance
The repository already includes read-only production checks:
```bash
npm run smoke:production -- https://itsabdullahnaveed.vercel.app
npm run audit:deployed -- https://itsabdullahnaveed.vercel.app
node scripts/audit-quality-phase5.mjs https://itsabdullahnaveed.vercel.app
node scripts/audit-icon-coverage.cjs --strict
```
These checks do not replace authenticated admin testing, form-delivery checks, provider verification, a browser-based responsive review, Lighthouse/Core Web Vitals, or a penetration test. Social icons are rendered only when the corresponding profile URLs are enabled and valid; this patch fixes visibility/contrast but does not invent missing profile URLs.

## Deployment safety
This is a feature branch only. `main` and the production deployment are not changed by this patch. Review the Vercel preview and complete the acceptance checks before merging.
