# Release 13.7.1 — Universal Pages CMS (core)

## Installation (GitHub browser upload)

Base checked: `abdullahnaveed-cyber/Abdullah-Naveed-new`, main commit `a204e652603ff8eccd5cd613bba0d958c6cda327`.
This cumulative Pages patch includes the prior 13.7 core files and the missing integration files. It does not need the previous installer, new npm packages, an environment-variable change or a manual Firestore migration. Do not delete existing project folders.

1. Back up the current repository / Firestore data. Verify the current root still matches the base commit or review differences in shared files (especially layout, header, footer, admin shell, sitemap and legal routes). If you made other changes after the base commit, merge rather than overwrite those changes.
2. Extract the ZIP. Open the existing repository in GitHub. Upload the extracted contents at its ROOT, not inside a new Release folder. Merge `app/`, `components/`, `lib/`, `public/`, `scripts/`, `examples/`. Preserve all other files.
3. Prefer a new branch such as `release-13-7-1` and a Vercel preview deployment. Commit the files. The configured Vercel build runs as usual. No installer or terminal command is required for the upload itself. The old `scripts/install-page-studio.cjs`, if already in the repository, is obsolete: DO NOT run it.
4. Check deployment build logs and run the verification checklist before promoting to production.

## Usage

Admin → Content management → **Pages** (`/admin/pages`). Add page → enter title/handle, choose template, upload `.docx` or add text blocks, set SEO and navigation options, preview, save draft, publish. Draft changes never replace the public snapshot until Publish. Noindex is the default for new pages; opt into indexing after review. Choose footer or More navigation link as needed. You can create a page such as `/refund-policy` directly. Existing legacy prefixed links `/pages/refund-policy` permanently redirect to the direct URL; if a previous dynamic handle conflicts with a static route, its old prefixed URL is retained. Legal pages remain `/privacy` and `/terms`, with aliases `/privacy-policy` and `/terms-of-use`.

The Pages list links to existing specialized editors for Home, About, Training, Blog, Contact, etc. It does not replace existing interactive pages with generic text. Existing privacy/terms text remains active until the managed version is explicitly published; unpublishing/trashing a managed legal version reverts to legacy settings content. Legal footer links remain visible for accessibility. New general pages disappear from public access when unpublished or trashed. Restore returns to draft, never to automatic publication. The original Word file is parsed locally in the browser; its bytes are not saved to the database. The structured blocks are saved when you click Save Draft/Publish.

SEO: metadata title, description, canonical, Open Graph/Twitter, index/noindex, sitemap. Search engines decide whether to index and how snippets appear. Existing global SEO controls remain available. No special Search Console submission is performed by this release.

Ten downloadable Word starter templates are under Pages → Word templates. Examples in `examples/` are optional files to import manually; they are not automatically published. Review legal drafts before publishing. For six separate course pages, use separate Word files or copy relevant sections; importing the combined curriculum creates ONE content page, not six enrollment records.

## Verification

- `node scripts/test-page-studio.cjs` — validation, unsafe links, reserved slugs, canonical path, table encoding round trip.
- `node scripts/test-page-studio-store.cjs` — mock store lifecycle, not a live Firestore emulator.
- `npx tsc --noEmit` and `npm run build` — run in actual repository with its dependencies.
- Preview: log in as admin; open Pages; import a policy Word file; save a draft; open its direct URL in an incognito window (must not show draft); publish; check URL and title/description in page source; edit draft without publishing and verify public content unchanged; test More/footer flags and noindex; open sitemap; trash; restore draft; test old `/pages/...` route and legal aliases; verify existing pages, booking, calculators, navigation and responsive styling still work. Confirm non-admin/staff cannot access mutations. Verify no unexpected SEO redirects or duplicate handles. Test a document with tables and a rejected unsafe link.

## Limits and follow-up

This is a source-level core CMS update, not the entire proposed advanced suite. Existing 10 selectable template categories share several responsive layout variants, not ten independent bespoke layouts. Content uses structured block editing with up/down order controls, not a full drag-and-drop visual designer. The editor has an in-place content preview, not exact device emulation. Embedded images, complex Word layouts and footnotes are not imported. DOCX upload cap 10 MB; structured content cap 180 KB; 800 blocks maximum. Pages list is not hard-capped at 500, but pagination is needed for large sites. Published URL handles are currently locked to preserve existing links; automated slug renaming/301 rule creation is not included. Existing redirect settings remain intact and may require future expansion for custom destinations. No scheduled publishing, password protection, bulk import, multilingual workflow, global template customization, custom AI SEO assistant, PDF export or complete generic migration of specialized pages in this patch. Full dependency-resolved Next.js build, live Firebase, Vercel, auth and full browser UI testing remain pending. Do not treat this as a production-tested release.
