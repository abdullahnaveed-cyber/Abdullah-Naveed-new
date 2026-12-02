# Appointment booking & course enrollment

## Installation
Merge the ZIP's files into the project root after applying earlier updates (including SEO listings, calendar pickers, Integrations and video testimonials). Run `npm install` if dependencies are not installed, `node scripts/test-appointments.cjs`, `node scripts/test-enrollment.cjs`, and `npm run build`. Deploy only after a successful build. Existing credentials and Firestore records are retained. Back up the changed files or make a Git commit before merging; revert that commit to roll back the code. Disable native scheduling before rollback if you have received appointment requests; keep records for manual follow-up.

## Free consultation appointments
1. Open Admin → Appointments (also linked from Integrations → Booking Calendar).
2. Enable website appointment scheduler. Set your working days, start/end times, duration and booking window. Save. Block holidays using the calendar picker. Default schedule is disabled; suggested values are weekdays, 10:00–17:00, 30-minute calls, 30 days ahead; review them before enabling.
3. Click View booking form and test `/contact#book`. Book Free Call CTAs route to this section. Dates/times are in Pakistan time (UTC+5); minimum notice is two hours. Only available slots are returned publicly, never visitor contact details. The server rechecks availability and uses a Firestore transaction to avoid overlapping reservations.
4. A successful request reserves its slot and appears as Pending. Review the date in the admin calendar, confirm or cancel, and contact the visitor with the meeting details. Cancellation releases the slot. Mark a confirmed appointment completed after its end time. A pending request holds its slot until cancelled; no automated expiry, rescheduling, video meeting link or visitor confirmation email is implemented. Existing appointments are not cancelled when availability changes.
5. Native scheduling replaces the external embed when enabled. Disable the scheduler to restore the configured external booking calendar or contact fallback. Native scheduling has its own enable switch; the integration's external-calendar switch does not turn it off. The system does not sync external calendars, so manually block dates/times as needed (whole-day blocking is supported).

## Course enrollment
1. Admin → Courses → edit each course and set Admission open for courses taking requests. Closed courses remain available for ordinary enquiries.
2. Training → Enroll Now scrolls to the registration form; course detail Enroll Now preselects that open course. Visitors choose course, full name, email, WhatsApp number, optional notes. Server checks availability and required fields. A successful submission must be saved in Firestore before acknowledgement. Admission is not automatically confirmed and no payment is collected.
3. Admin → Leads → Enrollment requests filters the existing recent-100 leads list. Records are marked `intent: enrollment`; older course enquiries continue to work. Use existing New/Contacted/Closed workflow to follow up. This is not a full student admissions database or payment workflow.
4. Public text labels are editable in Visual Editor → Training → Enrollment form and Contact → Appointment form.

## Notifications and analytics
- Existing Resend configuration can send an owner alert for appointment requests and enrollment requests. Enrollment uses the existing approved WhatsApp course-alert template when enabled. No new required environment variables. Provider acceptance is not proof of delivery; verify with a test submission.
- Events `appointment_requested` and `enrollment_requested` emit only on a successful response, respecting existing consent routing. They are not confirmed booking/admission events. Configure corresponding GTM/GA4 triggers yourself if using GTM. Do not include personal data in analytics.
- New Firestore documents are created server-side on save: `settings/appointments`, `appointments/{id}`, `appointmentDays/{YYYY-MM-DD}`. Enrollment uses `leads`. No client-side database access or rules changes required. Existing in-memory IP rate limiter and honeypot are basic controls, not distributed production anti-spam. Consider persistent rate limits/CAPTCHA before public high-volume use.

## Verification
Local tests use transpilation and mocked Firestore/React/fetch: appointment slot rules, simulated competing requests, cancellation, status transitions, authorization, enrollment preselection, closed courses, required fields, event dispatch, integration controls, date pickers and Visual Editor. Full Next.js build, real Firebase transactions, live browser and provider delivery are not verified in this environment (project dependencies are absent). After deploying, use a test appointment and enrollment, verify both admin records, cancel the test appointment to release its slot, and remove test leads if appropriate. Confirm mobile layout, forms and actual notification delivery.
