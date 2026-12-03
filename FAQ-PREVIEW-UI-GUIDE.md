# Private FAQ preview — UI/UX upgrade

Merge the included paths into the current project after FAQ-Private-Admin-Preview.zip. Do not replace package.json or package-lock.json. No new packages are required.

## Features
- Theme-aware editorial header, saved unique question count and admin management shortcuts.
- Search question and answer text (all saved items), original saved order and alphabetical sorting.
- Expand individual answers or all answers on the current page; keyboard-accessible native buttons.
- 25 questions per visible page, responsive layout, empty/no-match states.
- Uses existing FAQ heading, subheading and optional CTA from settings. No sample records are added.

The prior verified admin-session guard remains before private FAQ data reads; force-dynamic rendering and noindex/nofollow metadata remain. Sitemap and public homepage links are unchanged by this patch. Public FAQ sections and the bulk import pipeline are not changed. Pagination is client-side: all saved unique questions are fetched by the existing reader and sent only to the authenticated preview, not paginated at the database level. A database read failure may appear as an empty library because the existing reader returns an empty list on failure. For very large libraries, server-side search/pagination is a future improvement.

## Verification in Codespaces
Run after merging, with existing installed dependencies:

```sh
node scripts/test-faq-preview.cjs && node scripts/test-private-faq.cjs && npx tsc --noEmit && npm run build
```

Local isolated tests exercised 1,252 synthetic records (no writes), search across questions and answers, sorting, 51 pages, empty states, expand/collapse, and the authenticated server page contract. Local syntax/import checks passed for 225 TS/TSX files and 33 page contracts. CSS parsed and a mock-rendered Chromium fixture had no horizontal overflow at 320, 390, 640, 768, 1024 and 1440px. Live browser React hydration, Firebase, full Next build and deployment are not verified here because application dependencies are missing. Verify using a signed-in and a signed-out browser, and confirm no private questions appear in the public page or sitemap.

Rollback: revert the six files from this patch to their previous versions; keep the prior private access guard. Do not revert to the earlier public FAQ version.
