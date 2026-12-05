# Release 13.9 — Shopify-style Unified Description Editor

Baseline: repository `abdullahnaveed-cyber/Abdullah-Naveed-new`, inspected commit `3d7fedbed344ac295d8a5a14b23fde2f9ed294a9`. Requires the earlier Pages CMS (13.7.1) and unified admin (13.8 + hotfixes) files already installed. This is a source-code patch, not a full repository or a deployed release.

## Install
1. Back up the repository and Firestore data. Keep the previous working commit available.
2. Extract this ZIP and merge its `app`, `components`, `data`, `lib` and `scripts` folders into the repository root. Replace only the included paths. Do not delete any existing folders or unrelated files. If shared files were changed after the baseline, compare first.
3. Commit and deploy a Vercel preview. No new dependencies, environment variables or manual Firestore migration are introduced. No installer is required.
4. On the preview, use a temporary draft service/blog/page. Test add, edit, Word import, formatting, save, reload, public detail rendering, search listing and visibility. Verify existing records before publishing or merging to production.

## New editing experience
The shared record form is a single-page layout: title/basic information, one visual Description, Media & appearance, Search engine listing, visibility and collapsed Advanced settings. It no longer uses content tabs or requires separate overview, audience, deliverables, process, insights, references or FAQ boxes. Smaller structured records (FAQ, testimonial, education, etc.) retain necessary distinct inputs.

The shared visual Description is available on Services, Courses, Blog posts, Selected work/case studies, Activities and Pages CMS. It supports headings (H2/H3), bold, italic, paragraphs, quotes, ordered and unordered lists, safe links, simple tables, undo/redo, and DOCX import. Word imports are reviewed before applying and do not publish automatically. Empty titles can be filled from the imported document. Paste uses plain text, while DOCX preserves supported formatting. Inline images, nested list indentation, merged table cells, complex Word layouts and custom fonts are not supported. Covers still use the existing Media Library controls.

## Data compatibility
- Existing service/course/project structured content is loaded into one description for editing, without automatically changing storage. Existing public detail pages keep their legacy renderers until new rich content is saved. Public sections then render the validated new content rather than showing both copies.
- New `richBody` is a validated serialized array of blocks, stored in the same record. A valid empty array clears optional rich content; a blank form submission leaves the existing body unchanged. Existing legacy service/course/project body fields remain in the database for fallback/recovery. Old blog/activity required fields receive a plain-text or Markdown-compatible mirror when the new rich content is saved.
- Course private `topics` remains in Advanced settings and is never included automatically in the public description.
- Existing service standalone/noindex and parent-card visibility rules, blog/activity publication rules, URLs, SEO and media logic remain in place. Course and selected-work records retain their existing public visibility semantics, so test them in a non-production environment.
- Title, short card summary, and specialized metadata (duration, category, client, dates, etc.) remain because existing cards and public features need them.
- Draft duplication and the existing text transfer for services/posts/activities carry richBody. Existing whole-record backup/recovery flows continue to capture records where supported. Legacy specialized reporting, automation and SEO audits may still read older fields; this patch does not redesign those modules. Old content should be reviewed before first rich-content save, particularly blog-specific inline formatting, legacy FAQ presentation and any custom heading anchors.

## Verification and limits
Core policy and DOM converter passed strict TypeScript checks against the existing 13.7.1 policy/importer. A Chromium harness verified basic rich text round-trip and bold formatting. The supplied Privacy Policy, Terms of Use and curriculum DOCX files were imported and serialized successfully (25 curriculum tables). Modified TS/TSX sources passed syntax transpilation. Full repository TypeScript/Next.js build, React UI end-to-end, live Firestore writes and production rendering remain unverified in this environment. Do not deploy to production without preview tests.

Commands (optional, for local verification):
```
npm ci
node scripts/test-rich-description.cjs
npx tsc --noEmit
npm run build
```
