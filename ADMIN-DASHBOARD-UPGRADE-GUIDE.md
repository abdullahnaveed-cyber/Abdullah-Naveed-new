# Shopify-inspired admin workspace

Apply this patch on top of the latest website updates, including the filled icons and all-sections visual editor. Copy the files into the matching project paths. No dependency, database schema, Firebase rules or environment variable changes are required. The public pages, existing data, and fullscreen visual editor are unchanged.

## New workflow
- Admin overview: real existing lead and article totals, quick creation links, recent leads and integration configuration.
- Dark top bar, searchable module navigation (Ctrl/Cmd+K), grouped light sidebar, mobile drawer and account menu.
- Collection lists: text search, status filters when the collection exposes status, alphabetical sorting and 15 records per page. These controls run against the already-fetched collection, not a Firestore paginated query. No new database indexes are needed.
- Every repeatable collection uses the same Save and Save & add another controls. Normal Save opens the saved item with a success notice and Add another link. Save & add another redirects to a newly mounted blank creation form only after the write succeeds. This includes courses, services, FAQs, certifications, experience, projects, posts, activities and other repeatable records. The legacy singleton CV link is excluded. Existing bulk import and gallery tools remain available.
- Form validation preserves typed data on normal validation errors. Image processing blocks form submission until done; a client-side guard prevents repeated simultaneous submissions. Existing authentication and server validation are retained. Do not treat the client guard as a server-side idempotency guarantee.

## Deploy
1. Back up or commit your current working tree.
2. Extract the ZIP into the project root, keeping paths intact. Review `git diff`.
3. Run `node scripts/test-admin-dashboard.cjs` and `node scripts/test-site-editor.cjs` (with dependencies installed).
4. Run `npm run build`.
5. Commit and push only the files in this patch. For example, stage the admin source files plus this guide and test script, then commit and push the current branch.

## Acceptance checks on staging
- Open /admin on phone and desktop, expand each sidebar group, search for courses, use the account menu and open the visual editor.
- Create a test service, use Save, verify the success notice and Add another link, and open the blank form.
- Create another test service with Save & add another; verify a blank form opens and both records exist. Repeat for a course with unique slugs and a certification.
- Try a missing required field and a duplicate course or post slug; the input must remain available and no new record should be created.
- Start an image upload and attempt to save before it finishes. Verify the form does not save prematurely.
- Verify existing data, filtering, navigation, deletion confirmation, CV settings, and public page visibility are unchanged. Remove staging-only test records afterwards.

## Verification boundaries
Source syntax/transpilation and mocked server-action checks were run. The actual Next.js production build, React/browser interactions, and live Firebase were not verified here because the project's npm dependencies and live credentials are unavailable. Current deployed GitHub changes were not fetched; this is a patch based on the provided archive and subsequent patches.
