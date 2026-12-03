# Public testimonials with moderation

Apply after the Private FAQ Premium UI/UX and prior data-entry-only/video testimonial patches. The public feedback form lives at `/testimonials` (not an indexed testimonial archive). The footer always links to it, and the existing homepage testimonial section links to it when populated. Admin → Testimonial approvals or Testimonials → Review submissions opens the private inbox.

## Workflow
- A student/client submits a name, private email, optional course/role, 1–5 stars, written feedback (10–800 characters), and explicit consent to publication.
- The public API can ONLY write `testimonialSubmissions` with `status: pending`. It ignores any caller-provided publication flags. No public Firestore access is needed.
- An authenticated admin can approve or reject a pending request. Approval atomically creates a whitelisted public `testimonials` record (without email or private moderation metadata) and marks the submission approved. Rejection never creates a public record. Approval is idempotent against repeated review attempts. All ratings are eligible, including critical feedback.
- Existing testimonial fields, video layout, manual creation, ratings and visibility remain intact. Approved records appear in enabled sections according to audience and existing visibility rules. Use the published testimonial manager to hide or delete a previously approved public record. This does not delete its private submission history.

## Deployment
No new dependencies or environment variables. Existing Firebase server credentials and admin allowlist are required. Two server-only collections (`testimonialSubmissions`, `testimonialSubmissionLimits`) are created on first writes. Existing deny-all client Firestore rules must remain in place. Never make these collections public. Do not upload secrets. Review the site's privacy policy for collection/retention of feedback contact emails before public rollout.

Run in the correct Codespace with installed dependencies:

```
node scripts/test-testimonial-submissions.cjs && node scripts/test-testimonial-video.cjs && node scripts/check-app-contracts.cjs && npx tsc --noEmit && npm run build
```

Only commit after a successful build; inspect `git status --short` before adding files. Smoke test unauthenticated submission, admin approval and rejection, rating visibility on public sections, private email exclusion, repeated approval, and mobile/keyboard use. No actual content is seeded.

## Operational limitations
Public input is written feedback only; videos and images still use the existing admin-managed media fields. The inbox displays up to 100 records per status; pending records beyond that become accessible as earlier records are processed. Per-email limit: 3 in 24 hours; sitewide limit: 150 in an hour, persisted transactionally. Email is not verified; these controls are basic abuse mitigation, not full CAPTCHA or verified-review identity. Rate-limit documents are retained (no TTL configured). No automatic email notifications, reviewer verification or client status link. Admin can manually review all ratings; do not selectively suppress genuine negative reviews or misrepresent the testimonial collection. Public form is noindex. The admin inbox uses existing authenticated layout plus explicit auth checks. No actual Firebase, live browser, or full Next.js production build was verified in this environment. Local source contracts and mock tests passed.
