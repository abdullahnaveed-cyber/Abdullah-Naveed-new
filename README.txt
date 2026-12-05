CONSULTING PAGE — MANUAL UPDATE ONLY
===================================
Source reviewed: main branch, Abdullah-Naveed-new, 5 December 2026.
No remote repository, deployment or database writes performed.

1. Copy app/consulting/page.tsx to the identical path in your local repository.
2. Copy lib/consulting-copy.ts to the identical path in your local repository.
3. Apply site-copy.patch to the repository root:
   git apply --check path/to/site-copy.patch
   git apply path/to/site-copy.patch
   OR manually edit lib/site-copy.ts in these three places:
   a) Add import immediately after the opening comment:
      import { CONSULTING_ADVISORY_DEFAULTS, CONSULTING_ADVISORY_GROUP } from "./consulting-copy";
   b) Add ...CONSULTING_ADVISORY_DEFAULTS, just inside COPY_DEFAULTS = {
   c) Add CONSULTING_ADVISORY_GROUP, just inside COPY_GROUPS = [
   Do not replace the rest of site-copy.ts.
4. Existing saved consultingTitle and consultingIntro in Firebase take precedence intentionally.
   In site settings / Consulting heading and introduction set them to the following (or clear
   them to use the new defaults):
   Title: Make better business decisions. Grow with direction.
   Intro: I help business owners and leadership teams understand what is holding their business back, identify the right opportunities and turn uncertainty into a focused strategy. The emphasis is on making informed decisions before committing time, people or budget to execution.
5. New advisory copy lives in the Site Copy registry under Consulting / Strategic advisory content.
   Existing CMS data is retained; no data migration or deletion is required. Legacy shared service
   records marked for both pages are displayed only on Work With Me; consulting-only service
   records are still shown under specific advisory services. Review those records for strategic fit.
   Existing Consulting FAQs and Public GEO content remain dynamic: review saved content for duplication.
   Saved per-page SEO title/description override the new fallback metadata; update them in SEO settings if needed.
6. Run npm run build; preview /consulting and /work-with-me on desktop and mobile.
   Check all anchors, admin copy editing, FAQ, booking links, and the service detail routes.
   Commit and deploy manually when satisfied.

Existing CSS module, layout, navigation, other pages, shared data, and booking routes are preserved.
Consulting no longer reads the shared home process, shared problem cards, or duplicate testimonials.
Advisory outputs are illustrative and scope-dependent, not guarantees of business results.
Verification: TypeScript syntax and advisory key coverage checked locally; production build and actual
Firebase data/visual rendering not verified. No changes to GitHub were made.
