# Release 06C — Automation email connector and calendar export

Base: deployed Release 06B (including 06A-01). This patch is incremental; public pages, existing CMS/CRM, appointment booking, previous security rules and cron schedule remain unchanged. No new npm dependencies or composite Firestore indexes.

## What's included

- Optional daily admin alert digest after successful template and custom scheduled workflow checks at the existing 06:00 UTC / 11:00 PKT cron. If no conditions matched, no email is sent. Manual workflow runs never send customer or digest emails. A single daily record in the private `automationEmailDigests` collection freezes the aggregate message and a sender/recipient configuration fingerprint. It contains no client names, addresses, notes, custom workflow names or provider secrets. Resend is the only endpoint. The sender and single admin recipient come from existing server environment variables.
- Daily digest uses transactional claim/lease, stable per-day Resend Idempotency-Key, up to three total attempts, timeout and restricted same-day retry window (also less than 23 hours after preparation). The 24-hour provider window is documented at https://resend.com/changelog/idempotency-keys. A successful API response must contain an email ID before the UI reports provider acceptance. This does not prove delivery. No automatic backoff worker or delivery webhook is installed; a retryable failure is visible in Automation Studio and can be retried there the same day. Never bypass the retry limit if a provider response is ambiguous. Check Resend logs first.
- A private, confirmed-only `.ics` event export from each appointment card. UTC timestamps are derived from the PKT booking slot. The file is a generic busy time block, with no personal contact details or invitations. Import manually into a calendar. Re-importing may create duplicates depending on the calendar client; cancellation/rescheduling must be managed manually. No OAuth, calendar synchronization or Meet links are installed.

## Deployment

1. Back up the deployed GitHub commit and Firebase data. Extract the patch directly into the repository root. Reconcile if any files changed after 06B.
2. Run `npm ci`, `npm run test:remaining`, `npm run check:release`. Resolve any failures, including known legacy tests. Do not disable Next type checking.
3. Push to a preview branch and verify the Vercel build and authenticated pages. Preview deployments cannot send the new digest. Existing emails for other features are unchanged.
4. By default the digest is disabled. To opt in after staging checks, set these **production-only** Vercel environment variables and redeploy:

```env
AUTOMATION_DAILY_ENABLED=true
AUTOMATION_EMAIL_ENABLED=true
```

Keep existing `CRON_SECRET`, `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` (verified sender) and `CONTACT_TO_EMAIL` (single admin inbox). Never put actual secrets in GitHub. Email integration must be enabled in Admin → Integrations. A paid provider subscription is not added by the update; sending can consume existing Resend quotas. The new flag can be left unset to deploy without sending any new email.

## Acceptance checks

- `/admin/automation`: check the digest card displays today's PKT date, provider status and attempts. Set an enabled workflow threshold that will match on non-sensitive staging/test records. After opting in to production and a scheduled run, verify one accepted email in Resend and in your admin inbox; repeated cron runs should not send another daily digest. If no matches, verify `no-alerts`. Failed attempts may be retried through the admin button within the documented limits; do not deliberately trigger messages on real customer records.
- `/admin/appointments`: open a confirmed test appointment and download the event. Import into a private test calendar and verify the time zone, title and duration. Pending, cancelled and signed-out requests must not return a file. No appointment or calendar is changed by downloading.
- Verify signed-out `/api/admin/appointment-calendar` returns 401 and the cron endpoint rejects missing/incorrect bearer tokens.

## Verification and limits

10 mocked regression groups passed (including prior CMS/CRM groups and the new digest and calendar export); `test-priority-tools.cjs` and `test-appointments.cjs` also passed. Static syntax/local import checks passed for 311 TS/TSX files and 49 page contracts. Targeted strict semantic checking passed on nine changed TS/TSX files with mocked Next/Firebase/React declarations; this is not a full dependency-backed typecheck. No placeholder markers. Full production build, actual Firebase transactions, email acceptance/delivery, calendar import and real browser testing remain unverified in this offline environment. No external email or live database changes were made during these tests.

## Rollback

Disable `AUTOMATION_EMAIL_ENABLED` in production and redeploy, or revert this release commit. Leave existing digest records intact to preserve evidence and deduplication. A source rollback does not remove any manually imported calendar events or previously sent emails.

## Still pending

General visual workflow canvas, custom external actions/webhooks and background retry engine; two-way calendar OAuth/Meet, email campaigns and external CRM; entity graph, search console integration, testimonial verification; staff roles, backups, audit logs and final production audit.
