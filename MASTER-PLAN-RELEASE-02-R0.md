# Master Plan — Release 02 / R0 security and recovery foundation

## Scope and baseline
This patch starts the security/recoverability work in the Master Implementation Report. It was prepared on the accumulated local source through the testimonial photo privacy update. It is **not** an independently fetched production commit. No personal content, sample records, production credentials, Firestore records, package manifest or lock file are shipped or changed.

### Changed files
- `lib/request-security.ts` — bounded streamed JSON and transactional request quotas.
- `app/api/contact/route.ts` — persistent quotas for contact, enrollment, guide and newsletter submissions.
- `app/api/chat/route.ts` — daily public assistant request cap, bounded prompt, selected public FAQs only.
- `app/api/appointments/route.ts` — distributed booking and availability quotas.
- `app/api/admin/session/route.ts` — bounded login payload, string validation and redacted error logging.
- `app/admin/(protected)/security/page.tsx` — authenticated quota/recovery status dashboard.
- `components/admin/AdminShell.tsx` — searchable Security & recovery navigation.
- `scripts/check-release.cjs` — additional dependency prerequisites and regression checks.
- `scripts/test-search-listings.cjs` — correct private FAQ assertion; SEO fields must never index private preview.
- `scripts/test-request-security.cjs` — simulated concurrent quota transactions, actual request stream validation and mocked chat calls.

## Install and test (staging first)
1. Keep the current working production commit, verify `git status --short`, and create a branch for the patch. Back up production data before any future migration. Do not use `git reset --hard` or overwrite the working lock file with an old one.
2. Extract this archive into the repository root, compare the listed files with your current Git commit, and resolve any newer changes before replacing. No new dependency and no new mandatory environment variable. Use a non-production Firebase project and non-production API credentials for staging; do not send real client emails during tests.
3. In the correct Codespace:

```sh
npm ci && node scripts/check-release.cjs
```

`npm ci` must succeed first. The current repository should retain its repaired package-lock.json and the existing PDF/Excel/font dependencies. The local preparation snapshot did not contain those later lock-file changes, so neither package file is included in the patch. The release gate runs source contracts, mock regressions, full `tsc --noEmit` and `next build`. If it stops, capture the first error, do not suppress type validation. If dependencies have already been cleanly installed, use `node scripts/check-release.cjs` directly.

4. Audit dependencies separately: `npm audit` and `npm audit --omit=dev --audit-level=high`. Review direct/transitive advisories and compatible upgrades before applying fixes. Do not blindly run `npm audit fix --force`. The prior 17-vulnerability report is historical, not a current assessment.
5. Verify `/admin/security` after login; verify unauthenticated access is rejected. On staging test normal contact/enrollment, chatbot, appointment creation/approval/reschedule and availability. For a controlled quota test set `SECURITY_CHAT_DAILY_LIMIT=2` in staging and send three valid requests; verify the third returns 429 and no third paid call occurs. Check no raw IP or message contents in `requestQuotas`. Confirm private `/faq` returns 404 to non-admin, public selected FAQs are available to chat, and private unselected FAQs are not included in prompt. Review expected consent and testimonial photo privacy. Build passing alone is not a live smoke test.
6. Only after review and successful checks, commit the listed source files and deploy; keep the previous deployment available for rollback. Do not commit `.env.local`, provider tokens or backup contents.

## Quota behavior
| API | Per visitor per fixed 10-minute window | Global per UTC day | Optional server env override (daily) |
| --- | ---: | ---: | --- |
| Contact/enrollment/guide/newsletter | 5 | 300 | SECURITY_CONTACT_DAILY_LIMIT |
| Public AI assistant | 20 | 100 | SECURITY_CHAT_DAILY_LIMIT |
| Appointment submissions | 5 | 100 | SECURITY_APPOINTMENT_DAILY_LIMIT |
| Appointment availability | 60 | 3000 | SECURITY_AVAILABILITY_DAILY_LIMIT |

The default limits are proposed conservative starting values, not measured traffic-based recommendations. An integer from 1 to 100000 overrides the daily value; redeploy to change. UTC midnight is 5 AM PKT. Quota records are created on valid requests; downstream failures still consume a request. Fixed windows permit boundary bursts. This is not a DDoS firewall or a per-token cost budget. Blog cron and admin AI connection tests are not covered by the public chat limit. Per-response token limits already configured in the assistant remain unchanged; prompt truncation bounds context length, not exact provider-token usage. A later AI usage ledger should track actual tokens and costs and cover all AI operations.

On Vercel, the platform-supplied X-Forwarded-For header identifies visitors when VERCEL=1. On other hosts, or when that header is unavailable/invalid, all unidentified requests share one visitor bucket; don't enable the Vercel trust flag manually outside Vercel. Shared networks can hit a visitor quota. If Firestore is missing or unreachable the protected APIs return 503 instead of bypassing limits; this intentionally disables the old email-only contact fallback in that case. Global counters can be exhausted by abuse, and Firestore traffic still costs reads/writes. Use provider firewall/rate limiting and alerting as additional protection.

New `requestQuotas` documents contain a hashed visitor identifier (pseudonymous, not anonymous), window start, count and expiration timestamp. No raw IP, form values or message text is stored in this collection. Keep existing deny-by-default Firestore rules; the Admin SDK bypasses them. Enable Firestore TTL for collection group `requestQuotas`, field `expiresAt` to clean up expired documents. TTL deletion may be delayed; windows reset independently. TTL operations may incur costs. Never grant browser read/write access to quota records.

## Backup and restore (manual provider setup, NOT activated by this patch)
- In Google Cloud Console, select the correct production project → Firestore Databases → correct database → Scheduled backups / Disaster recovery → Edit. Enable daily backups and select a suitable retention period (proposed 7 days, subject to billing and retention needs). Verify the first completed backup in the console before claiming recovery readiness.
- Restore a selected backup into a separate new database via the documented restore flow. Do not restore over production. Check representative documents, images stored inside documents, private testimonials, and appointment records with authorized access. If using a separate staging project, use the managed export/import workflow and appropriate IAM instead; the app currently uses the default database and must not be pointed at the restored data casually.
- Keep private backups access-controlled. Firestore backup does not replace backups for Firebase Auth users, Storage buckets, external media, GitHub source, environment secrets, OAuth credentials or encryption keys. Securely retain the `INTEGRATION_FILES_ENCRYPTION_KEY` separately; never store it alongside public files. Check billing/IAM before creating backups. Recovery drills and documented retention remain R0 acceptance requirements.
- Official docs: https://firebase.google.com/docs/firestore/backups ; https://firebase.google.com/docs/firestore/manage-data/export-import ; https://vercel.com/docs/headers/request-headers

## Privacy review
Review your saved Privacy Policy in admin rather than automatically overwriting it. Suggested addition, subject to your review: “To protect the website from abuse, we use short-lived request counters associated with pseudonymous network identifiers. We also collect the contact details you provide when requesting appointments or enrollment, and the feedback, rating and optional profile image you submit for testimonials. Testimonials are reviewed before publication; a picture marked private is not published. You can contact us to request correction or deletion of your information.” Set a retention/deletion policy for rejected and private submissions and disclose your AI provider processing. Do not claim retention controls are automated until implemented.

## Rollback
If staging or production smoke checks fail, redeploy the previous known-good source commit or revert the patch commit. This does not delete existing lead, appointment, testimonial or professional records. Quota documents can expire via TTL; leave them intact during rollback unless separately reviewed. Removing this patch restores the prior per-instance limits, so treat rollback as temporary.

## Verification and open items
Locally passed: 234 TS/TSX syntax/import-export checks, 36 isolated page contracts, quota and request body tests, private FAQ/chat tests, data-only, appointment, enrollment, integration-file, integration, SEO metadata, SEO health, app catalogue, FAQ import/preview, testimonial approval/photo/video mock tests. No full typecheck/build: dependencies are not installed locally and npm registry DNS failed (EAI_AGAIN). Live Firebase, Vercel, current GitHub commit, actual AI calls, provider backups, current npm audit and restore drills are not verified. R0 remains open until these checks pass. Admin write audit trail, staff roles, comprehensive privacy/retention tools and broader security headers are subsequent R0 work. R1 individual service URLs and advanced SEO, R2 GEO/AIO/AEO, R3 SXO/global search, media/content management, Google Calendar, CRM, automation and reporting remain separate releases.
