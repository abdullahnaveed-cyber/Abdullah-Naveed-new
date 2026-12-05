# Release 13.2 — Consulting build and CMS hotfix

Base: Release 13 plus Release 13.1 navigation files and the supplied Consulting-Page-Update.zip. The corrected patch includes complete replacement files (no .patch step).

## Deployment
1. Extract the ZIP. Copy its contents into the repository root, replacing matching files. Do not create an extra folder inside the repository. Keep the existing other files and environment variables.
2. In particular replace `lib/site-copy.ts` (complete merged registry), `lib/consulting-copy.ts`, and `app/consulting/page.tsx` in the same commit. Do not reapply the original site-copy.patch.
3. Run `npm run build` with installed dependencies, or deploy on Vercel. Confirm Next.js type checking completes. Optional targeted check: `node scripts/test-consulting-types.cjs`.
4. Check `/consulting`, `/work-with-me`, and the admin Site Editor. Existing saved consultingTitle/consultingIntro take precedence. Clear these legacy fields to use new advisory defaults or custom advisory copy. Empty optional advisory text is respected; blank card titles/section headings hide their content/links. Essential title and CTA retain accessible fallbacks.
5. In Admin > Content > Testimonials, enable **Show on Consulting page** only for relevant published client testimonials. Existing unclassified reviews are not automatically labeled consulting reviews; they remain in other existing displays. No data migration or deletion.
6. Existing services with the Consulting visibility checkbox remain displayed even if also selected for Work With Me. Review their saved text for strategic fit. FAQs and Public GEO remain dynamic. Saved page SEO overrides remain authoritative.

## Fixes
- Advisory keys merged into COPY_DEFAULTS and COPY_GROUPS, so the existing Settings type, readers and allowlisted save actions recognize them. No unsafe index cast.
- New advisory areas, challenges, approach, outcomes and consultation CTA retained; execution/agency split and portfolio removed.
- Relevant testimonials restored through explicit per-record checkbox; original visibility and consent checks retained.
- Removed obsolete consulting-only editor controls and management shortcuts. Legacy copy keys stay registered for compatibility; shared homepage controls preserved.
- Mock page fixture resolves the new advisory module; tests cover real registry types, saved values, empty optional fields, service flags, testimonials, anchors and page visibility.
- Release 13.1 Nav.tsx and CSS included unchanged from that patch. No dependencies, credentials, hosting or migration changes.

## Verification boundaries
57 original regression scripts passed (two icon scripts use mocked library exports), plus the new targeted TypeScript registry contract. 372 TS/TSX files and 65 page contracts passed the existing source checker. This is not a full production build: local Next.js, React, Firebase and other dependencies are absent. No real Firebase data or Vercel deployment was changed.
