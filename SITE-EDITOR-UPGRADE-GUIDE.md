# Site editor upgrade

## Install
Apply this ZIP on top of the latest website updates, including the About/Consulting/Training/Activities/Work/Blog/Contact redesigns, filled icons and the header/footer alignment patch. Copy the files into the project root, keeping their folder paths. Back up your current source or make a Git commit first; manually modified versions of any replaced files should be reviewed before merging.

No new npm dependency or environment variable is required. Use the project's installed dependencies to run:

```bash
node scripts/test-site-editor.cjs
npm run build
```

## Use
Sign in to the admin account. Open the public site and click **Edit site**, or go to `/admin/editor`. Select a page, optionally search the sections, edit the text/settings and save. The on-site editor selects the current page automatically. The admin editor refreshes its preview after saving.

The shared registry contains 422 new text fields across 107 section/control entries and 11 page groups (10 public page groups plus Whole site). Detail-template settings are grouped under their parent pages: Training, Activities, Work with me and Blog. Shared component labels can affect multiple pages (e.g. course cards, testimonial tabs and navigation). Header/footer text, logos, theme settings, spacing and Google Maps are available through the relevant page or Whole site group.

Database content such as courses, projects, testimonials, activities, certificates, FAQ records and blog posts is managed using the contextual links to existing admin modules. These links open in a new tab; this release does not move the full record CRUD interface into the visual sidebar. The existing homepage layout module still controls section order/visibility. Other page layouts are not made draggable. Technical labels, form routing, dynamic values, content permissions, individual SEO metadata and URL slugs retain their existing management methods. Existing static interface defaults are preserved unless an admin saves a different value.

Both editors use the original authenticated server actions and merge settings in `settings/site`. No database migration or automatic database write is performed. New interface text keys accept at most 500 characters. Existing content and media limits remain in place. The frontend copy is rendered as React text, not HTML. Only public interface copy is passed to the copy provider.

## Validation
The included mock test checks the registry, page coverage, settings defaults, both save actions, merge preservation, invalid fields, length validation and authorization. TypeScript/TSX transpilation was checked on the updated files. The actual Next.js production build, live Firebase, real browser previews and deployment were not verified in the preparation environment (project dependencies were unavailable). After installation, check all public pages, the preview editor, and save one small heading change before proceeding. GitHub has not been pushed.
