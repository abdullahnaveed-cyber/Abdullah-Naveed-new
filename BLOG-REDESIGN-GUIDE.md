# Blog redesign — install guide

Merge the ZIP at the root of the existing project after the Homepage, Smart Icons and About page updates. This patch is based on the latest available local project, not on the live GitHub branch. Review the shared `lib/admin-collections.ts`, `lib/blog.ts` and `app/sitemap.ts` against any independent edits before replacing them.

## What changed
- `/blog`: editorial hero, latest-article spotlight, real category pills, search, nine articles per page, empty state and consulting/training CTA.
- `/blog/[slug]`: author and date, existing cover image, responsive article typography, desktop sticky table of contents, related articles and consultation CTA.
- Admin > Content > Blog posts: existing image field now also supplies archive and article covers. No new collections or environment variables. Existing content, IDs, Markdown handling and bundled trusted MDX files remain intact.
- Publishing: when Firestore contains any post records, only valid published records are public; bundled sample posts are used only when Firestore is unconfigured or its posts collection is empty. On a configured database read failure, the blog returns an empty list/404 rather than restoring old sample posts. Hidden blog archive also hides article details and removes them from the sitemap on revalidation.
- Search/filter URL variants are noindex, pagination URLs are canonical, article Open Graph type is article. Existing OG image generation remains unchanged. Card covers crop to fit; article covers use contain. Missing covers use a themed fallback on cards and no empty cover on details; broken remote image URLs are not auto-detected.
- Both pages render dynamically for current admin data. Existing Firestore reads may increase with traffic; consider caching/query pagination if the archive becomes large. Pagination limits rendered cards, not database reads.

## Verification and deployment
Run from the project root:

```bash
npm install
node scripts/test-blog-redesign.cjs
npm run build
```

Review `git status` and commit the changed files. Push your branch to GitHub and verify the Vercel build. No new dependency has been added.

```bash
git add app/blog components/blog/BlogCard.tsx components/blog/BlogList.tsx lib/blog.ts lib/blog-view.ts lib/admin-collections.ts app/sitemap.ts scripts/test-blog-redesign.cjs BLOG-REDESIGN-GUIDE.md
git commit -m "Redesign blog archive and article pages"
git push origin main
```

Syntax/transpilation, CSS parsing, local imports, mock data integration, search, category filters, pagination, article headings/links, publication visibility, sitemap and empty states passed. Mock-generated HTML fixtures were checked in Chromium at 320, 390, 640, 768, 1024 and 1440px for horizontal overflow. These were not full Next.js application/browser or live Firebase tests. A complete TypeScript typecheck, production build and Vercel deployment have not been verified.

After deployment, check real cover images, actual articles, unpublished URLs, mobile navigation, contact CTA, category/search/pagination links and sitemap. Hero and editorial labels are static. Blog post fields are still administered through the existing blog form.
