# UI/UX shared experience polish

Scope: public navigation touch sizing and keyboard Escape focus, admin tablet/mobile workspace, mobile input sizing, long-form content wrapping, theme-aware 404 and error recovery. No Firestore writes, API changes, dependencies, content seeds, or new environment variables. Search shortcut and existing admin module links are retained. CSS uses the existing theme variables.

## Install in the actual project root

Start from a clean working tree (or commit existing intended changes first). Upload this ZIP into the Codespace root and extract only the new files:

```sh
cd /workspaces/Abdullah-Naveed-new
unzip -n UI-UX-Shared-Experience-Polish.zip
npm ci && \
node scripts/install-ui-experience.cjs --check && \
node scripts/install-ui-experience.cjs && \
node scripts/test-ui-experience.cjs && \
npx tsc --noEmit && npm run build
```

The installer validates all five existing files before writing any of them. It preserves the existing navigation and auth logic. If it reports an unexpected structure or customized recovery page, stop and provide that file; do not force replacement. I/O failures after validation may still require manual rollback. The installer can run again without duplicate changes. Review `git diff` and `git status --short` before commit. Do not commit ZIPs, `.next`, `node_modules` or `.env` files.

Changed existing files: `app/layout.tsx`, `components/layout/Nav.tsx`, `components/admin/AdminShell.tsx`, `app/not-found.tsx`, `app/error.tsx`. New files: `app/ui-experience.css`, two scripts and this guide.

## Acceptance testing still required on real deployment

- Public pages (home, about, consulting, training, activities, work, blog, contact, service detail, search, testimonials): actual user-entered content, images, navigation, typography, spacing, CTA and footer. Check widths 320, 390, 768, 1024, 1280, 1440; long titles and no-content cases.
- Admin: mobile menu, keyboard search, actual active module, wide tables, validation, save and error states, date pickers, filters, image upload, private FAQ and testimonial moderation.
- Keyboard and assistive technology: visible focus, Escape, labels, errors, screen-reader navigation, color contrast for the configured theme and reduced motion.
- Booking, enrollment, contact, testimonial, search and chatbot interactions: successful and failed requests; preserve privacy and approval rules.
- 404 and error recovery, including unauthorized private routes; no disclosure of hidden content.
- Real browser testing (Chromium, Firefox, Safari/iOS), performance and Core Web Vitals. Verify build, Vercel preview and production after review.

## Verification scope

Installer, syntax, idempotence, fail-closed checks and compatibility with the delivered 05A search shortcut passed on available source snapshots. CSS parsed successfully. Isolated Chromium HTML/CSS fixtures passed overflow/touch-target checks at 320, 360, 390, 768, 1024, 1280, and 1440 pixels. Fixtures are not a running Next.js app. Actual latest GitHub checkout and full dependency build were not available; 04E and 05A deployment/build are not independently verified. This is a shared polish patch, not certification of complete UI/UX.

## Rollback

Use Git to review and restore only the five installer-modified files to their pre-install versions (keep any earlier uncommitted work separately). Remove only the new patch files if desired. No database migration or data deletion is needed.
