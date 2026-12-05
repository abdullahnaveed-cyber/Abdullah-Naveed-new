# Release 13.9.1 — Consulting UI + direct SEO editor

Base inspected: GitHub commit b233553c342be68545f4ce4e9bfcfa9222707495.

Extract the ZIP at the repository root. Merge folders, replacing only files in this patch. No new package or database migration is required. Do not remove other files. Check for edits since the base commit before overwriting.

- `components/admin/SearchListing.tsx`: One visible named field each for `seoTitle` and `seoDescription`. Manual edits are no longer split from a hidden submitted field. No blur reset or automatic-mode checkbox. `Use default` fills the editable field; clearing it saves an empty override and restores server fallback. Defaults are now saved as explicit metadata if left filled. The site-name suffix remains server-managed.
- `app/consulting/page.tsx` and `consulting.module.css`: Advisory-only public page. Removes the service catalog query and service-detail links; does not change services or Work With Me records. Keeps existing advisory copy keys, heading editor, FAQ and testimonial filters, GEO section, booking URL and page visibility. Legacy #services anchor now leads to advisory topics. Existing `showConsulting` service flags remain in storage/admin but no longer render a catalog on this page. The abstract hero graphic is illustrative, not a performance chart.
- `scripts/test-consulting.cjs`: replaces old service-catalog expectations with advisory-only fixtures.
- `scripts/test-seo-editor-direct.cjs`: mocked editor state regression checks.

Run `node scripts/test-consulting.cjs`, `node scripts/test-seo-editor-direct.cjs`, `npx tsc --noEmit` and `npm run build` in the full project. Use a Vercel preview first. Test editing the SEO field (select all, type, clear, type again), save, reload, and check the published page metadata. An unpublished service has no standalone search result; noindex prevents indexing even if metadata is saved. Verify Consulting desktop/mobile, accordion, booking CTA and existing copy. The exact live typing fault was not reproduced; this patch simplifies the input/save contract rather than claiming a verified root cause. Full production build, integrated browser testing and live Firebase persistence remain unverified. Pages Studio uses its own SEO editor and is unchanged.
