# Release 08.0 — Production stabilization

Base: Release 07.2 Full. This is a production-stabilization source update, not a certification of the live deployment. No public layout, hero, branding, content, Firebase data or admin workflow changes. No new npm dependencies, Firestore indexes, rules, cron entries, or required environment variables.

## 1. Apply and verify

Extract the patch into the existing 07.2 repository root, replacing matching files. If you are on an older version, use the full archive in a separate directory and compare with your current repository; preserve your own commits and environment values. Commit the changed files and create a Vercel preview deployment before promoting. Do not commit credentials. Retain the last successful commit for rollback.

With Node 22 and registry access:

```sh
npm ci
npm run check:release
npm audit --omit=dev
```

The release gate now includes every `scripts/test-*.cjs` file, full TypeScript validation and Next.js build. It intentionally fails on missing dependencies or any failed test. Review vulnerability findings before promotion; do not blindly run `npm audit fix --force`. Next.js fonts may also require network access at build time. The current container could not download the locked `zwitch@2.0.4` tarball or resolve registry.npmjs.org; full build and audit have not passed here.

After deploying the preview, run the read-only checks against the origin (preview authentication may block these checks):

```sh
npm run smoke:production -- https://YOUR-PREVIEW.vercel.app --preview
```

For the public production deployment:

```sh
npm run smoke:production -- https://itsabdullahnaveed.vercel.app
```

The script checks homepage, robots, sitemap, llms.txt, admin redirect, unauthorized private health/backup API responses, missing route, and nosniff headers. It does not submit forms, log in, send messages or modify data. If the platform streams a redirect or 404 as HTTP 200, inspect it manually; don't weaken access checks just to pass the script. Preview llms.txt is expected to be disabled. Production must use the correct canonical origin and indexing policy.

## 2. Error monitoring and private health

Next.js 15 instrumentation emits a structured `website.request_error` line for captured server request exceptions. In Vercel, open the project Runtime Logs and filter for that event. The added event has UTC timestamp and fixed route/router categories only. It does not include request paths, cookies, query strings, error text, customer content, or secrets. Existing framework/provider logs may still contain details; restrict their access. Configure retention, notifications and any log drain in the hosting account. This hook does not capture every handled error, browser error, timeout or outage. Use the existing private Security page for a database connectivity check (`/api/admin/health`). Unauthorized callers should receive 401 and no private information.

The historical root `health-route.ts` is now a compatibility re-export of the authenticated, minimal health check, rather than a detailed credential diagnostic. Private admin API responses have no-store and noindex headers. The existing Firebase session validation and restrictive Firestore rules remain unchanged.

Reference: https://nextjs.org/docs/15/app/api-reference/file-conventions/instrumentation

## 3. Managed backups and disaster recovery (owner activation required)

The existing content JSON export is a limited manual recovery aid. It is not a complete database backup. The repository stores site image documents in Firestore `media`, and other collections may contain media data or external references. A managed Firestore backup includes Firestore-resident records and indexes, including those media documents, but not externally hosted media, Authentication users, TTL policies, application source, or hosting secrets. Back these up separately using the relevant provider. Keep the integration credential encryption key secure; without it encrypted credential records may not be recoverable.

Use Cloud Firestore managed scheduled backups instead of granting the public website broad backup or restore permissions. Billing and operator permissions are required; check costs and retention before activating. A suggested starting policy is daily backups retained for four weeks; this is a proposed default, not an existing setting or guaranteed recovery time.

1. Verify the actual production Firebase project ID in Vercel/Firebase (do not paste credentials into a chat).
2. In Google Cloud Console, open Firestore Databases and the Disaster recovery/Scheduled backups settings for the default database. Review existing backups and schedule. If already scheduled, keep the existing policy unless it needs review.
3. If not scheduled, create a daily schedule with an approved retention. Optional operator script (requires authenticated Firebase CLI on PATH, Unix-compatible execution; direct CLI also works on Windows):

```sh
node scripts/managed-backup.mjs YOUR_FIREBASE_PROJECT_ID status
# Run the next command only after checking costs and explicitly approving a new schedule:
node scripts/managed-backup.mjs YOUR_FIREBASE_PROJECT_ID create-daily-28d
node scripts/managed-backup.mjs YOUR_FIREBASE_PROJECT_ID status
```

The script never modifies an existing schedule, deletes a backup, or restores data. For direct CLI use:

```sh
firebase firestore:backups:schedules:list --database '(default)' --project YOUR_FIREBASE_PROJECT_ID
firebase firestore:backups:schedules:create --database '(default)' --recurrence DAILY --retention 4w --project YOUR_FIREBASE_PROJECT_ID
firebase firestore:backups:list --project YOUR_FIREBASE_PROJECT_ID
```

4. Confirm the first backup finishes successfully. Restore a selected completed backup into a **new isolated database** through the provider's restore workflow. Do not delete or overwrite the live default database. Disable all external email/webhook/calendar actions during drills. Verify record counts, representative document data and media, private access controls, index configuration and TTL policy separately. Use an isolated staging configuration to test application behavior (this release does not switch the production SDK to the restored database automatically). Record backup age, restore duration and outcome. Actual RPO/RTO must be measured, not assumed. If a real disaster occurs, coordinate recovery with an authorized cloud operator and validate security/routing before switching traffic.

5. Maintain a secure separate source/environment/Authentication recovery procedure. Limit access to backups and never store private lead data in GitHub or public storage.

References: https://firebase.google.com/docs/firestore/backups and https://firebase.google.com/docs/firestore/disaster-recovery

## 4. Final production acceptance checklist (not marked as completed)

- Vercel preview build passes; full `check:release` and dependency audit pass or findings are explicitly remediated/accepted.
- Verify 360px, 390px, 768px, 1024px and 1440px widths in real browsers. Check hero text, portrait, gold #CC991D booking CTA, glass header, mobile menu, footer marquee, admin dashboard. No horizontal overflow; keyboard, focus, reduced motion and contrast review.
- Run Lighthouse or equivalent for public pages on mobile and desktop. Review LCP, CLS, INP (field data when available), image delivery and accessibility. Compare real measurements, not static estimates.
- Verify real admin sign-in, role isolation, CRUD, private exports and audit log using test records in staging. Verify all forms, appointment flow and newsletter consent without contacting unintended recipients.
- Confirm sitemap, robots, canonicals and JSON-LD; Google Search Console indexing is separate from source code. Inspect actual status.
- Activate optional provider flags only after credentials, permissions and staging tests. Verify Resend delivery, unsubscribe, Calendar reconciliation, Search Console, automation queue and webhooks individually.
- Confirm managed backups and perform an isolated restoration drill. Verify Vercel runtime monitoring, notifications and access restrictions.
- Roll back to the previous successful commit if a release regression occurs; this patch has no data migration to reverse.

Optional expanded product scope still not implemented in this release: automatic two-way Calendar/Meet, scheduled/segmented campaign automation, unrestricted multi-step workflow canvas and WhatsApp actions, historic traffic/campaign analytics, universal publishing and granular per-action permissions. These are not needed to launch the existing personal site but remain open if required. No claim of complete penetration testing, accessibility certification, live build success, or production readiness is made.
