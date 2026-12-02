# Events & Activities redesign

Merge the four source files at their existing paths. This patch assumes the previously supplied Activities and Smart Interface Icons updates are installed. No new dependencies, environment variables or Firestore migrations are needed.

- `/activities`: dynamic latest-published spotlight, real activity/category counts, URL-based search and category filters, responsive archive cards, invitation link.
- `/activities/[slug]`: responsive editorial details, event metadata, optional cover/video, photo gallery with native dialog and previous/next controls. Draft or missing activities still return 404 through existing data access.
- Existing homepage/training cards, admin forms, collections, invitation route and sitemap remain unchanged. Filtered/search URLs are noindex and retain the original canonical.
- Hero and section copy are static in the two page files. Activity data is still managed via Admin → Content → Events & Activities; add photos after saving an activity. Only publish photos you have permission to use.

Run `npm run build` in your installed project. Commit the four changed source files, then push to your branch. Check `/activities` and a published `/activities/<slug>` on desktop and mobile. Test combined search/category, draft 404, gallery open/close/arrow navigation, and invitation form.

Validation performed in the authoring environment: TypeScript transpile diagnostics, local import and CSS class checks, CSS parsing, mocked archive/detail rendering and filter/metadata/empty-state checks, and isolated Chromium layout fixtures at 320, 390, 640, 768, 1024 and 1440 px. Full Next.js build, live Firebase and actual hydrated React gallery interactions have not been verified. No live GitHub push was performed.
