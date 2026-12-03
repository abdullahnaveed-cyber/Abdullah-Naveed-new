# Review notifications and workflow conditions

Merge this patch on top of Consolidated-Priority-Workspace-Recovery-Privacy-SEO. It is based on the last delivered local source, not a fresh live checkout. Compare any local edits before replacing files. No new npm dependency or database migration.

## Review email
- A new optional checkbox on /testimonials records consent to a one-time review email. Existing submissions without this field are not eligible. It is not a marketing subscription. The preference is not copied to public records.
- In Admin > Testimonial submissions > Approved or Rejected, open Review notification email. Verify the address belongs to the submitter independently before checking the verification box. The checkbox is admin attestation, not automatic email ownership verification. Never claim verification if not actually performed.
- The server checks original permission, current review state, and admin authentication. Pending and withdrawn records are ineligible. Email contains a generic review decision and no photo, rating, or testimonial content. The integration uses existing RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL and email integration enablement. No email is sent automatically.
- A private reviewMail object tracks attempts on the original submission. The same provider idempotency key and payload are retained for retries within 23 hours of first attempt; after that, reconcile in Resend before contacting the person separately. An accepted provider response is not proof of delivery. Provider sends already in flight cannot be recalled on withdrawal. Do not attempt manual parallel sends.
- Update your published privacy notice to describe the optional transactional email and provider before production activation.

## Automation Studio
Two new monitored sources: pending appointments (including pending reschedules) and posts explicitly saved with published=false. Five templates total. Each can use at least/at most threshold. Older saved settings default to at least. Zero is supported only for at-most. Existing scheduling, cron secret and daily deduplication are preserved. The studio does not send emails, publish records, or mutate appointments. Counts are snapshots and not continuous monitoring. Failed scheduled runs still require scheduler retry; no automatic email/webhook execution is included.

## Installation and verification
1. Merge changed files, preserving local edits and never copying credentials or build output.
2. `npm ci && node scripts/test-review-notifications.cjs && node scripts/test-priority-tools.cjs && node scripts/check-release.cjs`
3. In staging use your own consenting test email; check opt-out, pending, approval/rejection, duplicate click, provider acceptance and privacy withdrawal. Verify daily workflow cron configuration and counts against actual records. Inspect privacy, cookies, footer and UI after deployment.
4. Rollback via Git revert of this patch commit. Existing reviewMail and reviewEmail fields are private and harmless if the old code is restored; do not delete original testimonials.

## Verification limitations
Mock notification and workflow tests and syntax/local contract checks pass. Full Next build, actual Firebase, real delivery, full browser QA and security audit have not been verified here. This does not complete general-purpose workflow builder, content management, advanced SEO, public video testimonials, calendar OAuth, staff roles, backups or analytics. 
