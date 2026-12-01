# Homepage polish and case study details

Based on `Abdullah-Naveed-Homepage-Updated.zip`. Merge these files into the existing project, preserving unrelated changes. No new npm packages or Firebase rules are needed. Existing record data and URLs remain unchanged.

## Affiliations
- Cards have a maximum width of 160px, minimum height of 56px, and wrap on small screens instead of stretching to fill the row. Logo height is 32px. Long names wrap; logo cards may grow vertically.
- The current and previous organization groups and admin controls remain intact.

## Case study page
- `/work-with-me/[id]` uses the existing site container, responsive header, bounded project image, project facts and an in-page navigation for nonempty Challenge, Strategy, Execution and Results sections. Missing fields/images do not leave empty blocks. Back link, external project URL, CTA and SEO metadata remain available.
- Fill the project fields in Admin > Content > Selected work. No fabricated descriptions or results are generated. A hidden Work With Me page still makes the case study unavailable by design.
- The user did not provide a case-study screenshot or error, so the change is a layout improvement, not a confirmed fix for a live route error.

## Testimonials
- Go to `/admin/content/testimonials`. The status panel reports the section's saved visibility and number of eligible records.
- If the section is hidden, click **Enable on homepage**. This removes only `testimonials` from `settings/site.homeHidden`, with admin authentication and a transaction. Other settings remain unchanged.
- Complete Name and What they said, and untick Hide from homepage for genuine testimonials you have permission to publish. Empty/hidden records are intentionally not shown. The student-only tab works without a client testimonial.
- The public section no longer depends on the scroll reveal animation. It has a direct anchor at `/#testimonials`.
- No sample testimonials are created, and no existing testimonials are overwritten or unhidden automatically. Live Firebase state is not available here; the exact reason for the reported absence has not been verified. If the status panel reports enabled and eligible records but the homepage still fails to show them, check deployment version, Firestore logs and browser console.

## Verification
Run after installing the project's existing dependencies:

```sh
node scripts/test-home-polish.cjs
node scripts/test-home-upgrade.cjs
npm run build
```

Isolated source transpilation and mock JSX/database tests passed. Full type check, Next.js production build, browser rendering and live Firebase integration have not been verified here.
