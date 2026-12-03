# Release 05A — Public Website Search / SXO foundation

## Scope
Adds `/search` with server-rendered text search, six content groups plus All results, case-insensitive all-term matching, title-first ranking, canonical internal links, noindex, 12 results per page, and a compact header shortcut. No new dependencies or data migration. Only generic interface copy is bundled; professional content comes from stored public records. No search query collection or tracking is added (the query is in the URL, so normal infrastructure access logs and browser history may contain it).

## Prerequisites and installation
Release 04C and Release 02 must already be in the checkout. Release 04E is independent of the search code, but finish its integration and build before combining releases. This patch was prepared against available reconstructed source, not a live checkout. Do not run force resets or overwrite an uncommitted deployment.

1. Open the correct Codespace, `cd /workspaces/Abdullah-Naveed-new`, `git status -sb`, `git fetch origin`, `git pull --ff-only origin main`. Resolve local changes safely first if pull fails.
2. Upload `Master-Plan-Release-05A-Global-Search.zip` into the project root (the same directory as package.json). Then run `unzip -n Master-Plan-Release-05A-Global-Search.zip`. The archive contains new source files and scripts, not full replacements for existing website files. If a file already exists, compare it before replacing. Confirm scripts with `ls -l scripts/install-release-05a.cjs scripts/test-public-search.cjs`.
3. Run `npm ci && node scripts/install-release-05a.cjs --check && node scripts/install-release-05a.cjs && node scripts/test-public-search.cjs && npx tsc --noEmit && npm run build`. The preflight verifies all integration targets before editing. It deliberately stops on incompatible structure. Running the installer again should report no changes. Existing source changes: header Nav, request-security quota, Security dashboard, URL redirect policy and middleware. The previous release gate script is not required by this installation.
4. Inspect `git diff` and `git status --short` before staging. Commit only the intended new/modified source, test and guide files; do not commit the uploaded ZIP, .next, environment files or node_modules. Deploy only after a successful build. Verify browser tests below.

## Behavior and limitations
- Search looks at page labels, public record titles and selected public text fields, not full article bodies, SEO metadata, tags, private FAQs, geoPageContent, contacts, testimonials, credentials, CV, or admin data. Public articles/activities require published=true and standalone services require publishDetail=true. Hidden/noindex records and hidden/noindex parent pages are conservatively excluded. Redirect sources are excluded, and service paths use the existing stable ID helper. No sitemap or robots changes are needed: search metadata is noindex/nofollow and the explicit sitemap does not include this new route.
- Each relevant collection query projects named text fields, requests at most 201 records and searches at most 200. The UI reports partial coverage when that cap is exceeded. It is a search scan limit only, not a database/import limit. Results paginate 12 at a time; every valid query/filter/page is a fresh search. This is not a full-text indexed search service. No cache of draft-sensitive records is stored. Empty/one-character queries perform no search database reads.
- Distributed Firestore quota uses the existing Release 02 quota system. Default 20 requests per visitor per fixed 10 minutes, 200 website-wide per UTC day. Optional server variable SECURITY_SEARCH_DAILY_LIMIT overrides the daily cap. On quota or database failure, the search page displays an unavailable message. The existing Security dashboard shows actual usage. Consider a dedicated search index if content/traffic grows; Firestore scans are billed reads. Vercel forwarded IP handling follows the existing security helper.
- Search reserves `/search` as a public route. Any preexisting exact `/search` redirect remains deletable and is bypassed in middleware; delete it in the Redirect Manager. Other redirects are unchanged. Existing cached legacy redirects in browsers may require a private window for testing.
- No automatic linking or related-content widgets on all detail pages in 05A, no autocomplete, typo tolerance, full article search or geo content search. Those require separate follow-up. Generic labels are not yet added to Visual Editor.

## Browser and production checks
- On desktop and narrow mobile, click header search icon; check logo/menu/booking button fit and keyboard focus.
- Visit `/search`, type a real saved service/course/article name; validate category and pagination, result destination, empty state and noindex response. Test published and unpublished versions using real admin records (do not add dummy content to production).
- Check that hiding a page or adding noindex removes its search results and that private FAQ/CV never appear. Check enabled redirect sources are not listed.
- Check Admin > Security & Recovery for Website search quota; test unavailable and rate-limit states in a staging environment.
- Full Next build, real Firebase and browser checks are not verified in the patch authoring environment. Mock tests and isolated policy typecheck were run. If any preflight or build error occurs, stop and provide the exact output.

## Rollback
Use a dedicated Git commit for this release. Revert that commit if necessary; do not remove Firestore request quota documents or existing professional content. No migration was performed.
