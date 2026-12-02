# Appointment approval, rescheduling and client notifications

Apply **Appointment-Booking-and-Course-Enrollment.zip** first, then merge the six changed files from this patch into the project root. Do not replace the entire project. No new package, database collection, public API route or Firebase rules change is required. Existing appointments and reservations remain compatible. Older appointments without a revision or notification receive the new fields on their next admin action.

## Workflow

1. The visitor requests an available time on `/contact#book`. The record is pending and the slot is held, not confirmed. The existing email to the administrator remains unchanged.
2. Open Admin → Appointments and select a pending request. Use **Approve & notify client**, optionally add a message (meeting instructions/link), then submit. Only this explicit action makes the booking confirmed. Decline releases the slot and sends a decline notice.
3. For pending or confirmed appointments, expand **Propose new date / time**. Select a working date and a slot aligned with the current appointment duration. The server checks the schedule, notice window, blocked dates, email conflicts and reservations. If unavailable, nothing moves. If available, the old reservation is released and the new one held in a single Firestore transaction. The record returns to pending and shows Awaiting client agreement. The email gives previous and new timing, PKT and reply instructions. New duration uses the current schedule setting.
4. When the client replies accepting the alternative, tick the client-agreement box and approve. There is no automatic email-reply ingestion or public acceptance link. The client gets a new confirmation email. A previously confirmed time is no longer held once the alternative is saved.
5. Cancel an active request/booking to release its slot and notify the client. Completed appointments are recorded manually after the call. Pending slots do not expire automatically: decline/cancel stale requests to free them.

## Email configuration

Admin → Integrations → Resend Email must be enabled. Existing server environment variables `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` (verified sender), `CONTACT_TO_EMAIL` (monitored reply address) must be configured. The client is sent a plain text transactional email at the submitted email address. No email is sent on a failed transaction. The visitor's submitted address is not independently verified. The public receipt does not trigger an additional client email; the existing admin request notification is unchanged.

The appointment saves even if the email provider is unavailable. The card displays the latest notification's queued/sending/failed/not configured/accepted state. Accepted means Resend returned an email ID, not that the message was delivered. Retry a failed or interrupted send from the card. A versioned idempotency key and a short transaction lease reduce duplicate sends; automatic retry stops after 23 hours from the first provider attempt because Resend retains idempotency keys for 24 hours (https://resend.com/changelog/idempotency-keys). If sender or recipient configuration changed after an ambiguous attempt, check Resend logs and contact manually. New decisions supersede the prior notification; this is not a complete notification history. There is no background email worker, delivery webhook, WhatsApp template notification or Google Calendar synchronization in this patch.

## Validation

Run `node scripts/test-appointments.cjs` and `npm run build`. Tests use a mock transaction database and mock provider response. Production build and live integration are not verified here.

On a preview deployment, request a slot using your own test email; confirm the pending state and admin alert. Approve with a note and check the recipient inbox. Propose another time and verify the prior slot is open and the new slot held. Test an occupied slot and check the previous booking is unchanged. Reply to the proposal and approve again. Cancel and verify release. Test an invalid email provider configuration on staging: the status change should persist, while email status shows not configured/failed. Restore configuration and use Retry client email. Do not test with real clients without permission.

Rollback: restore previous source versions from the preceding commit (all data fields are additive). Existing new proposed appointments remain pending and their moved slots remain reserved. Review those records manually if rolling back to the old admin interface. Do not restore an outdated database snapshot over active bookings.
