# About page — editorial redesign

Merge the archive into the existing project root, retaining the paths. Commit the changed files and deploy. No new npm package, database collection, or Firebase rules are needed. Do not replace the rest of the project.

## Story photo
The settings uploader saves images in Firestore `media/storyImage` and records a versioned relative URL `/media/storyImage?v=...` in `settings/site`. The old `photoSrc` rejected that format. The new helper accepts it as well as legacy raster data URLs and HTTP(S) image links. The About page uses the same cached settings reader as the homepage. When the story has content but no story photo is available, it tries the configured hero photo. If a configured image fails in the browser, it attempts the next source; if both fail, it displays a neutral portrait placeholder. A text-only story remains text-only when neither image is configured.

Open Admin > Settings > Other pages > About page: My story. Check that the uploaded preview is visible, save, then visit /about. If the story still fails, open its saved `/media/storyImage?v=...` URL directly and confirm an image response; a 404 means the media document may be missing, so re-upload the original image. The actual live Firebase data has not been inspected.

## Design and data
- Responsive editorial intro and anchor navigation to available sections.
- Statistics read the same four settings pairs as the homepage. Empty pairs are omitted; the old hardcoded defaults are not displayed.
- Two-column story with a contained image on desktop, stacked on mobile.
- Current/past timelines with expandable responsibilities. Existing role dates and descriptions remain unchanged. Past roles without an end date are not labelled Present.
- Existing certificate cards, image expansion, verification links, published CV visibility and page visibility retained.
- Expertise, education, achievements and skills are visually reorganized, without modifying saved records.
- Existing brand colors, font and shared page-width/margin settings retained. No homepage, header or footer changes.

## Verification
Run `node scripts/test-about.cjs` after dependencies are installed, then `npm run build`. Test with actual data at mobile/tablet/desktop widths, inspect story/hero photo fallback, expand a role, open a certificate, and follow the CV link. Isolated source/data tests passed here. An isolated Chromium fixture using the new page stylesheet, sample data and mocked shared components was checked at 320, 390, 640, 768, 1024 and 1440px; no horizontal overflow was observed. Full production build and live Firebase/Next.js browser integration were not run.
