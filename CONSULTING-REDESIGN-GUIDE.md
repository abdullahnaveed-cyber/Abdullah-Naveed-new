# Consulting page redesign

Merge the ZIP at the root of the website project, after applying the Smart Interface Icons update. Only the Consulting route and its scoped CSS are replaced; no shared component, settings, database, or package files are changed.

## Files
- `app/consulting/page.tsx`
- `app/consulting/consulting.module.css`
- `scripts/test-consulting.cjs`
- `CONSULTING-REDESIGN-GUIDE.md`

## Admin content
- Visual editor > Consulting page: existing heading and introduction.
- Content > Services: enable Show on the Consulting page; existing smart icon controls and uploaded icons are used.
- Content > Problem cards: enable For businesses; saved cards take precedence over legacy visual-editor fallback text.
- Visual editor > How I work: existing step titles and descriptions are reused in the roadmap and process.
- Content > Selected work: up to three records not marked Hide from homepage are shown as a general portfolio preview; case-study URLs are unchanged. No implication that every project was consulting work.
- Content > Testimonials: up to three valid, visible client testimonials from the existing audience reader. Student and hidden records are excluded. Ratings are not invented.
- Content > FAQs: enable Show on the Consulting page. Only questions with answers are rendered and included in FAQ JSON-LD.

New editorial headings, navigation labels, and explanatory copy are in the Consulting route; existing admin-controlled content is retained. Empty services/challenges/process/portfolio/reviews/FAQs sections are omitted; section jump links follow the visible sections. Page visibility and the existing 60-second revalidation policy are preserved. Calls go to `/contact?topic=consulting` using the existing lead flow. The agency link points to `/work-with-me`.

## Verify
After installing the project's existing dependencies:

```sh
node scripts/test-consulting.cjs
node scripts/test-smart-icons.cjs
npm run build
```

The included mock test exercises the actual route using mock readers and a lightweight JSX renderer. It does not replace Next.js, live Firebase, or production tests. An isolated Chromium fixture using the rendered mock markup and actual consulting stylesheet was checked at 320, 390, 640, 768, 1024 and 1440px for overflow, service columns, links, and FAQ toggle behavior. Full application build, real fonts, SmartIcon rendering and live contact/Firebase tests are not verified in the development environment. Verify deployment in Vercel and test with actual records.
