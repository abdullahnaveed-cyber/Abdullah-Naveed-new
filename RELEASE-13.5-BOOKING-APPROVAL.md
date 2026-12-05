# Release 13.5 — Manual booking approval hotfix
Apply over Release 13.4 (also compatible with Release 13 base for these six replacement files). Upload the contents of the ZIP at repository root. No dependencies, env changes, migrations or record deletions.

## Changes
- Contact no longer exposes an external booking iframe/link when native scheduling is disabled or unavailable. It displays the existing contact request fallback. Saved integration URL is retained for reference.
- Native booking creates a pending reservation, without a client confirmation notification. Its existing new-request email is addressed to CONTACT_TO_EMAIL (admin); ensure this is your own inbox.
- Email dispatch checks that the notification kind matches current appointment status both when claiming the notification and immediately before attempting provider delivery. A queued approved notification cannot send for a pending appointment. Explicit admin proposals, declines and cancellations keep their existing notification behavior.
- Existing manual Google Calendar sync and private Meet creation remain unchanged; Meet creation requires a confirmed appointment. No automatic invitation/Meet link is added by this patch. Admin may include an already-created meeting link in the optional approval message, or manually share the private Meet link after confirming and creating it.

## Deployment checks
1. In Admin → Appointments, enable website appointment scheduler, set working days/hours, save. The public Contact page must show the native request form; if disabled, the contact fallback is shown.
2. In external Google Calendar appointment schedules, Calendly, Cal.com or other providers previously used, unpublish/disable the old public booking page if no longer wanted. Previously shared links and external provider invitations are not controlled by this patch. Do not delete historic appointment records.
3. Check CONTACT_TO_EMAIL is your admin inbox, not a customer's address. Check other external automations for automatic invite actions if unexpected email persists.
4. Submit a test request with a test email you control. Verify Pending approval, no client confirmation or meeting link; admin alert may arrive if configured. Approve in Admin and verify confirmation email. If configured, manually sync confirmed event and create Meet; share link intentionally. Decline or reschedule only as intended.
5. If an email still arrives before approval, inspect sender, subject and provider logs; redact recipient address and meeting URL before sharing. Previously sent messages cannot be recalled by this patch.

## Verification
Passed local scripts: test-appointments.cjs, test-contact-redesign.cjs, test-integrations.cjs, test-master-release.cjs, check-todo.mjs. Database/email/calendar provider tests are mocked. No real email sent, deployment, live settings changes, or full Next.js build performed. Source identifies an approval-bypass route but actual live sender is unverified.
