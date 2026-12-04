# Release 07.2 — Hero typography and layout

Base: deployed Release 07.1. Apply the patch at the repository root.

- The existing editable greeting is displayed directly above the large name in the same Pixelify Sans font at a smaller responsive size. A trailing name or `{name}` placeholder is omitted to avoid duplicate identity text.
- The large name is positioned higher on the screen. Its original font, responsive sizes, color layers and placement behind the portrait are retained.
- The saved value statement follows the name, using its previous body typography. Roles remain aligned bottom right. The text blocks use normal vertical flow so longer content can expand the section instead of colliding with the roles.
- The portrait, settings, background, navigation, booking color and admin dashboard are unchanged. No database or dependency changes.

Changed files: `components/sections/Hero.tsx`, `app/ui-experience.css`, `scripts/test-hero-reflow.cjs`, `scripts/check-release.cjs`, this guide.

After installing existing dependencies, run `node scripts/test-hero-reflow.cjs`, `node scripts/test-header-dashboard-refresh.cjs`, and `npm run build`. Verify desktop and mobile hero rendering with real saved portrait/copy, including narrow and short screens. Local isolated JSX tests, existing UI tests, page contracts, source syntax, placeholder check and CSS parser passed. Full production build and live rendering have not been verified because local project dependencies are missing.

Rollback: restore the four changed source/test files from Release 07.1.
