# Release 06B — Content transfer and CRM communication

Base: Release 06A Full plus 06A-01 Vercel hotfix. The patch is for that already deployed version. No dependency, Firestore rule, index, scheduler, or environment variable changes. Public page components and design remain unchanged.

## Changes

- Content transfer now supports posts, activities, affiliations, regular FAQs, private SEO FAQs, services and problem cards. Text-only JSON (website-content-v1), 20 rows and 1.8 MB maximum per import. Existing posts/activities use `slug` as the record ID; other collections use `id`, which is removed from the document before storage. Services keep their separate URL slug. Imports create hidden/private records with visibility flags forced off; current/archived IDs are never overwritten. Import is transactional. Media, publication flags, personal records, testimonials, and other always-public collections are not transferred. New ordered records start with order 0; use Display order to arrange them. This is not a complete backup.
- Lead management adds a private manual communication log (email, WhatsApp, phone, meeting, other; inbound/outbound/internal). Summary up to 1,000 characters, maximum 50 entries per lead. No automatic provider calls. Entries are embedded in the lead, so deleting the lead also removes the new log. At the cap, new entries are blocked rather than silently deleting earlier entries. Clearing the entire history is explicit and permanent. Lead revision checks protect concurrent edits. Existing lead stage-event records are unchanged.
- Attention score is a deterministic urgency indicator, not AI or a conversion likelihood. Urgent/high/normal priority contributes 40/25/10, overdue/due today contributes 40/30, new/proposal sent/qualified contributes 15/15/10, and an available contact contributes 5. Completed stages score zero. High attention scores are shown in the inbox; the detail panel explains factors. No score stored in Firestore.

## Deployment

1. Back up the current GitHub commit and existing Firebase data. Extract the patch into the repository root (do not nest it inside another folder). If there are newer manual changes, reconcile the eight changed source/test files before replacing them.
2. Run `npm ci`, `npm run test:remaining`, `npm run check:release`. Resolve all failures before promoting the build. The existing full gate can still encounter previously known legacy test issues; do not disable type checks to deploy.
3. Push to a preview branch, check the Vercel build, and verify the authenticated routes below. Promote only after successful testing. No new provider credentials or indexes required by this patch.

## Acceptance checks

- /admin/content/faqs, /admin/content/seoFaqs, /admin/content/services, /admin/content/problems, /admin/content/affiliations: Import / export opens the matching transfer screen. Export one record, change its ID to a fresh test ID and import. Verify public visibility is disabled, duplicate IDs fail, and the admin can edit the draft. Remove test records after checking. Review private SEO FAQ visibility separately.
- /admin/leads: select a staging lead. Log a communication, reload, and verify persistence. Open two tabs; a stale edit should be rejected. Confirm attention reasons change with priority and follow-up date. Test clearing only on staging records. Confirm existing CRM notes and status remain intact.
- Signed-out access to /api/admin/content-export?collection=faqs must return 401. Public pages should not expose imported drafts or communication summaries.

## Verification and limits

Eight mocked regression groups passed with Node.js 22. Static checks passed on 307 TypeScript/TSX files and 49 Next page contracts. The new pure policy modules passed strict TypeScript checking with Node type declarations; the seven changed TypeScript/TSX files passed a targeted semantic check with mocked Next/React/Firebase declarations. No placeholder markers were found. Full dependency installation, real SDK type check, production build and live Firebase/browser checks were not performed in this environment because required dependencies are unavailable. The previous deployment was reported successful by the user; this update has not been deployed or tested against live customer data.

## Rollback

Revert the Release 06B commit and redeploy the previous successful version. Imported records and communication logs are database changes and will not be reverted by a source rollback. Use the recorded pre-release backup and review new records before any restore. Never clear production history just to test rollback.

## Still pending

Universal media backup, scheduled content publishing, external automation connectors and durable retries, staff roles/team assignment, provider-synchronized communication, calendar and email campaign integration, entity graph and search analytics, testimonial verification, comprehensive audit logging, and final production testing.
