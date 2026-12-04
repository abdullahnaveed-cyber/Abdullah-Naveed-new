# Remaining development — release 06A

Base source: `Abdullah-Naveed-new-main.zip` (commit archive `33011c40293de4848e8f7cf9a4df17923e2f1df6`). This is an incremental source update, not a production certification. Existing public page layouts, content, branding, Firebase project configuration and dependencies have not been replaced. No live database records or deployed settings were changed during development.

## What's included

| Feature | Location | Scope |
| --- | --- | --- |
| CMS revisions, archive and restoration | `/admin/recovery`, individual content editors | Posts, activities, affiliations, FAQs, SEO FAQs, services and problem cards. Restored records are hidden/draft or kept private; testimonial consent records are excluded. Applies to ordinary edits/deletes, not every separate bulk/import/editor pathway. |
| Display-order editor | Content list → Display order | 10 allowlisted collections, up to 200 records each; drag or use arrow buttons; transactional saves reject stale collections. |
| JSON transfer | Posts or activities → Import / export | Export up to 20 text records at a time, import 1–20 as private drafts, max 1.8 MB. Existing/archived slugs never overwritten. Images, video links, galleries and private metadata excluded. Not a full backup. |
| Custom workflow builder | `/admin/automation/builder` | Up to 10 saved workflows; one to three count-based conditions, AND/OR branching, manual execution and optional daily schedule. Only internal alerts/results; no external sends or automatic record mutations. |
| Daily automation cron | `vercel.json`, `/api/cron/automation` | 06:00 UTC (11:00 Pakistan time), with existing bearer-secret check, production flag, preview restriction and daily deduplication. |
| CRM sales pipeline | `/admin/leads/pipeline` | Six existing stages; aggregate counts and latest 15 records with explicit saved status per stage; move using stage selector, preserving CRM notes and follow-up fields. Board-initiated moves recorded privately. Legacy records without an explicit status remain in existing inbox. |
| Security/repository baseline | `.env.example`, `.gitignore`, `next.config.mjs` | Placeholder environment template, ignored secrets/build output, nosniff, referrer, framing, permissions and private admin response header rules. CSP/HSTS/role-based permissions are not claimed complete. |
| Release checks | `scripts/test-remaining-development.cjs`, `scripts/check-release.cjs` | Added mocked transaction/authorization tests and repaired the outdated admin-dashboard test mock to support revision history. |

## Installation and staging verification

1. Back up the current Git revision and use Firebase's supported backup/export procedure before any production update. Preserve existing Vercel environment variables and Firestore rules. Do not upload `.env.local` or service-account keys.
2. Extract the complete updated source archive into a fresh working copy, or extract the changed-files archive at the root of the exact base revision. Do not place the archive itself in the GitHub repository. The changed-files archive contains additions and replacements only; this release does not delete any original files.
3. Use Node.js 22 and the existing lockfile. Run the following from the repository root:

   ```bash
   npm ci
   npm run test:remaining
   npm run check:release
   npm run dev
   ```

   The release gate includes full TypeScript checking and Next.js production build once dependencies are installed. Resolve any failures before deploying production. The current offline environment could not complete `npm ci` because the cached tarball for `zwitch@2.0.4` was missing; no dependency versions were changed to bypass it.
4. In a staging Firebase project with matching environment configuration, verify admin login, existing public routes, content ordering, recovery, transfer, workflow builder, existing automation templates and lead stage changes. Use disposable content and leads for mutation tests. Check that unauthorized API/export access returns 401, restored content is not public, and stage changes preserve other CRM fields. Review browser layout at desktop and mobile widths. Test existing embeds and integrations with the added security headers.
5. Firestore: new collections are server-only (existing deny-all browser rules remain). The pipeline uses the same `leads` `status` equality + `createdAt` descending composite query as the existing filtered lead inbox. Due follow-up automation uses `status` + `followUpDate` ascending. If either index is absent, create it via the Firebase console index prompt, retaining all existing indexes. No automatic index migration or Firestore rules deployment is included.
6. To activate the daily workflow schedule, confirm `CRON_SECRET` is configured securely in Vercel and set `AUTOMATION_DAILY_ENABLED=true` in the **production** environment. Existing blog and IndexNow schedules are unchanged. Check the Vercel plan's cron quota and production logs, then verify execution history in the template and custom workflow workspaces. No workflow sends external messages. A failed run may be retried by an authorized manual run or future scheduled invocation; no automatic retry queue is included.
7. Deploy only after the staging release gate passes. Verify Vercel status Ready, Firebase reads/writes, admin access, public routes and cron execution. Roll back to the previous deployment if an existing feature breaks. New private recovery or automation documents created after deployment should be retained if rolling back.

## Verification in the development environment

- 35 of 45 existing regression scripts passed after repairing the admin-dashboard mock; 10 remain failed or blocked (legacy mocks, stale expectations, or missing dependency packages).
- New regression script passed all six groups: recovery, ordering, content transfer, custom workflows, pipeline and cron configuration. These are in-memory mock tests, not live Firebase tests.
- Static contract check passed: 305 TypeScript/TSX sources, 49 page definitions, local import/export checks and syntax checks. Strict placeholder scan passed. Configuration module loaded successfully.
- Full dependency installation, semantic TypeScript check, Next.js production build, dependency vulnerability scan, browser testing, live Firebase, provider connections and actual cron execution are not verified here.

## Still remaining

- Universal CMS import/export, images and attachments, full database backup and restore, coverage of all edit pathways, publishing schedules and retention policies.
- Free-form visual automation canvas, external webhooks/actions, configurable schedules, delivery confirmation, retry queues and provider connectors.
- CRM team assignment, lead scoring, communication history, email/WhatsApp campaigns and external CRM synchronization.
- Google Calendar/Meet and Search Console OAuth connections, analytics dashboards, entity/Knowledge Graph management, indexing notifications and advanced search reporting.
- Testimonial identity verification and public video submission with explicit consent; automated invitations and self-service withdrawal.
- Staff role-based access, comprehensive audit logs, alerting, dependency audit, automated backups, spending controls and production security/performance/accessibility audit.
- Repair the remaining legacy regression tests and complete a full build/deployment verification before declaring a final release.
