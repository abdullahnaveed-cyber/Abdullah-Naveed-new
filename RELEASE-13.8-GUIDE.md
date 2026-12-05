# Release 13.8 — Unified Admin CMS (record editor foundation)

Base inspected: Abdullah-Naveed-new, commit `38279b891d32ba800f5e7f3abde4effc86b8afa2` (includes Release 13.7.1 Pages and DOCX importer). This patch is incremental, not a full repository. Do not overwrite an independently modified file without comparing it first.

## Installation
1. Back up the repository or use a new GitHub branch for a Vercel Preview deployment.
2. Extract this ZIP into the repository root (the folder containing `package.json`), merging `app`, `components`, `lib` and `scripts`. Do not delete existing directories. Replace the indicated two existing source files; the other four source files and test script are new.
3. Commit the changed files and let Vercel build the preview. No new packages, environment variables or Firestore migrations are needed. Keep the existing package lock and previous Pages CMS release files.
4. Optionally run `npm ci`, `node scripts/test-unified-admin.cjs`, `npx tsc --noEmit` and `npm run build` in the full repository.
5. Check preview before production: Services → edit a record. General shows title, description and the existing Smart Icon picker. Visibility remains on the right (or below on small screens). Detailed content, media, search listing and advanced controls are separated into tabs. The save bar is sticky below the admin header. Existing SaveForm still handles errors and unsaved changes.

## What changed
- Shared ItemForm for the existing content collections; common General, Content, Appearance, SEO and Advanced sections where applicable. Simpler records only show relevant tabs.
- All configured fields remain mounted inside the same original form. Hidden sections are not cleared, disabled or recreated when changing tabs. Native required-field errors in inactive tabs open the relevant panel; server-side validation remains unchanged.
- Optional long content sections are collapsed by default, and the public page continues using the existing record fields and rendering contracts.
- Smart Icon remains in General for services; other media appears in Appearance. Existing Smart Icon and media components remain in use.
- Existing search listing title/description fallbacks and service canonical paths are unchanged. Noindex lives in SEO; publishing and display toggles stay in Visibility. Noindex is not access control.
- New service, course, post and activity slugs are suggested from the title; existing URLs are never automatically rewritten. Service image alternative text is suggested from the title for new records and should be edited to describe the actual image. Manual overrides are respected. Existing service stable IDs still appear in their actual URLs.
- Existing order value is in Advanced; supported collections link to the existing drag-and-drop order manager. Tags in Advanced. Record removal, revision history, private preview, recovery and supported duplication are collapsed outside the main editing form.
- DOCX preview uses the existing bounded browser importer (Release 13.7.1). Services, Courses, Blog, Selected Work and Activities use a common field mapping module. File is parsed locally; it is not uploaded to Firestore. Select imported values, review and explicitly Apply before saving. Existing populated fields are initially unchecked. Replacing populated fields requires confirmation. Oversized proposals cannot be applied; text remains available for manual copying. Unmatched sections are retained for review, not silently discarded. Server validation, publication and persistence continue through the existing save action.

## Word heading conventions
Use a Word Title style for the title and Heading 1 for section headings. Fill existing Word templates with real content, removing placeholder instructions. Use Heading 2 for individual FAQ questions and normal paragraphs for answers. The older general Pages templates are still valid for Pages; the record importer recognizes common headings but does not guarantee mapping every arbitrary document.

| Record | Recognized examples |
| --- | --- |
| Services | Short Description, Overview, Who It Is For, Deliverables, Process, Expert Insight, Key Takeaways, References, FAQs |
| Courses | Short Description, Course Overview, Audience, Learning Outcomes, Duration, Class Format, Curriculum |
| Posts | Short Description, Article, regular article headings |
| Selected Work | Summary, Client, Challenge, Strategy, Execution, Results |
| Activities | Short Description, Full Description, Organization, Your Role, Location |

Existing specialized record fields are plain text (blog supports existing basic Markdown). Word formatting is simplified; tables become text rows, images are not imported, and course `topics` remain private. For rich structured tables, use Pages CMS. The importer does not change the record publication state, visibility, media, date or URL automatically.

## Preview acceptance checklist
- Edit a real service with populated advanced values. Switch between tabs, change only title/description, save, reload, and verify all original detailed fields, images, icon selection, visibility and SEO are preserved. Test a legacy service with an empty slug; editing it must not rewrite its URL.
- Add a new service and check slug suggestion and manual override. Publish only a test service if you intend it to be public. Test both card visibility controls and noindex independently.
- Import a DOCX into a disposable service; verify selected fields, FAQ pairs, unmatched text, oversized proposal handling, and cancellation. Test a populated record: imported fields must not replace existing values without confirmation.
- Add a draft post or activity; submit with required content missing while General is active. The Content tab should open and report the missing field. Check keyboard tab navigation and mobile sticky save bar. Test Save & add another and browser back/leave warnings.
- Confirm service, course, post, activity, work, testimonial and FAQ public pages are unchanged by the editor-only patch. Test private testimonial consent constraints, media uploads, revision recovery and order management with appropriate test records.
- Test Pages CMS separately; this release intentionally leaves its database/rendering implementation unchanged.

## Scope limits
This is the shared record-editor foundation, not the entire proposed advanced CMS. No true WYSIWYG/drag-and-drop visual layout builder, AI assistant, new SEO/GEO features, per-service new public templates, bulk import, rich Word image/table integration in specialized records, or public curriculum expansion is added. Existing SEO, order management, Pages CMS, recovery and draft duplication capabilities are reused. The separate Pages Studio is not yet migrated to a single shared editor component. No existing records or production settings have been changed by preparing this ZIP. Full Next.js build, TypeScript project check, actual React rendering, Vercel deployment and live Firebase persistence remain unverified until tested in the complete repository.
