# Work With Me — portfolio redesign

Apply this patch to the project after the Homepage, Smart Interface Icons and Testimonials updates. Extract into the existing project root; do not replace other folders. No new npm packages, environment variables or Firestore writes are introduced.

## Files
- `app/work-with-me/page.tsx`
- `app/work-with-me/ProjectCard.tsx`
- `app/work-with-me/work.module.css`
- `app/work-with-me/[id]/page.tsx`
- `scripts/test-work-page.cjs`

## Content and behaviour
- Visual editor `work` still controls the hero title/introduction.
- Services use `getServices("workWithMe")` and the existing SmartIcon component. Enable the Work With Me visibility flag for the relevant service records.
- Selected Work records supply titles, client, category, summary, images, external link and case study chapters. `hideOnHome` excludes a record only from the homepage, not the full portfolio. No new project records or results have been inserted.
- Archive search and category filters are GET query parameters. Filtered views are noindex with the base archive canonical; the existing detail URLs are unchanged. Both routes render dynamically rather than using 60-second ISR, to read current content on navigation (potentially more Firestore reads).
- The first project with a usable ID and configured image is spotlighted, falling back to the first project with a usable ID. No image is required to create a case study. The placeholder applies when the image field is missing or invalid; a remote image URL that fails to load is not detected by this patch.
- Client testimonials reuse the existing reader/visibility rules, maximum three. No student testimonials or invented ratings.
- Related projects prefer matching categories, maximum three. Empty case study chapters are omitted.
- The new editorial labels and brief-to-delivery steps are static text. Project CTA links use the existing `/contact?topic=start-a-project` route.

## Verify and deploy
Run from the project root after installing the project's existing dependencies:

```bash
node scripts/test-work-page.cjs
npm run build
git add app/work-with-me scripts/test-work-page.cjs WORK-WITH-ME-REDESIGN-GUIDE.md
git commit -m "Redesign work with me and case study pages"
git push origin main
```

Check the deployed archive, search and filters, case study links, mobile navigation and actual project images. Send a test enquiry only when appropriate. Review Git status before committing. Do not force push.

## Verification performed
TSX transpilation, CSS parsing, local import and CSS class checks, mocked archive/detail rendering, search/filters, canonical/noindex handling, visibility, client-only reviews and missing/invalid detail IDs passed. Isolated Chromium HTML/CSS fixtures (mocked icons/components, not the running Next.js application) showed no horizontal overflow at 320, 390, 640, 768, 1024 and 1440px, including empty archive and detail layouts. Full type checking, Next.js production build, live Firebase, real image rendering and actual enquiry submission were not verified. The live GitHub repository has not been modified.
