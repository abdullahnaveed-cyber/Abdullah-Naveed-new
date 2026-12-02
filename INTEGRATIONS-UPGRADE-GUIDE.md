# Integrations control centre

## Install

This patch is based on the previous Shopify-Inspired Admin Dashboard and All Sections Visual Editor source, plus the existing page redesigns. Apply only the supplied files to the matching paths (review any independently edited files before replacement). It does not replace About page files, courses, admin shell or package manifests. Take a Firestore backup and commit current project changes first.

From the project root:

```bash
node scripts/test-integrations.cjs
npm run build
```

The test uses the installed TypeScript development dependency. Commit the changed files after the production build succeeds. Deploy normally to Vercel. No additional npm package or mandatory environment variable is introduced. Existing environment variables, public tracking IDs, contact map and lead records are preserved. The new integration settings, state and logs are created on first save/run/test. Existing server-only Firestore rules deny browser access; do not loosen them.

## Admin use

Open `/admin/integrations` (Settings / Integrations). Search or filter the 14 cards. Select Manage to edit one integration at a time. Save before testing. Status 'Configured · unverified' means the expected settings exist, not that events are arriving. 'Last test passed' refers to a recorded test, not continuous uptime or confirmed message delivery. A new save invalidates that indicator until another test. Recent activity shows up to 30 entries globally and a subset on each detail page. Logs contain operation/status/time, not credentials or lead information.

- GA4/GTM/Meta/Clarity and verification IDs can be saved and enabled/disabled. Existing public IDs and environment fallbacks remain. Use the enable switch to turn off an environment-supplied GA4 or Maps setting. Direct GA4 is intentionally suppressed if GTM is configured and enabled; if your container includes GA4 or Meta, avoid duplicate direct installation. Use Tag Assistant, Analytics DebugView/Realtime, Meta Test Events and Clarity's dashboard to validate real events. Search Console and Meta domain ownership still require provider-side verification.
- Calendar: existing `NEXT_PUBLIC_CAL_URL` is a fallback; the editable booking URL supports HTTPS Calendly, Cal.com, Google Calendar and Microsoft Bookings hosts. Map settings share the existing Contact page settings. Paste the standard Google Maps embed HTML; no new API key is needed for the standard share embed. Third-party embeds may have independent privacy requirements.
- Claude: choose an account-supported model ID or leave blank for the existing environment/default. Configure name, greeting, extra instructions and output token count. The assistant remains subject to the existing factual and safety instructions. Test makes a real small request to Anthropic and can incur charges. The existing in-memory per-instance request limiter is retained; this is not a global daily spend limit.
- Blog: enable/disable, topic rotation, model, writing tone and every 1/2/3/7 day cadence. Existing Vercel daily cron stays unchanged. The agent checks the elapsed interval and uses a Firestore transaction lease to prevent overlapping agent runs. Manual generation bypasses frequency, not disabled status or one-post-per-day guard. Drafts are always unpublished. Review before publishing. Existing `CRON_SECRET` remains required for cron authorization. Check Vercel cron logs and the integration activity log. The schedule is not a new cron provisioning system.
- Resend: server credentials `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`. Email alerts can be disabled; saved lead records remain. Explicit Test Email sends a real message to the configured recipient.
- WhatsApp: preserve existing course-only alerts and approved three-parameter template. Configure `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ALERT_TO`, `WHATSAPP_ALERT_TEMPLATE`, `WHATSAPP_GRAPH_API_VERSION`, optionally `WHATSAPP_ALERT_LANGUAGE`. Test WhatsApp sends sample parameters to the configured recipient. API acceptance does not prove delivery; delivery receipts/webhooks are not installed. Email and WhatsApp status are visible on new lead detail records.
- Firebase: test checks a real server-side Firestore read. `/api/admin/health` now requires a verified administrator session; anonymous requests receive 401. Credential material is not displayed. Hosting/cron configuration remains managed in Vercel.

## Consent and event tracking

The new consent key asks visitors for a fresh choice (old binary choices are not migrated). Analytics and marketing can be selected separately; optional tracking scripts are blocked until the required consent. GTM is conservatively gated behind both categories because its arbitrary tags are managed outside this application. If GTM is active, analytics-only consent will not load the GTM container or direct GA4. Configure the provider's own consent settings and triggers; never add the same tags twice. Footer has Cookie preferences. Changing an existing choice updates available provider consent APIs and reloads the page. This is not a certification of legal compliance or guaranteed deletion of all third-party cookies. External maps and booking embeds have separate provider policies; review your privacy notice and consent approach before use.

Custom events contain fixed event names, not form values. `generate_lead`, `course_enquiry`, `event_invitation`, `guide_request`, `newsletter_signup` are emitted only after a successful contact API response (not a form click or honeypot). `book_call_click`, `whatsapp_click`, `download_cv` indicate intent, not a completed appointment, WhatsApp delivery or completed PDF transfer. `view_course`, `view_case_study`, `view_article` are route views. Events go to the configured direct GA4 or GTM and consented direct Meta. Map them to conversion goals/triggers within each provider. Initial events may be missed if the provider script is unavailable, blocked or not initialized. Do not count both GTM and direct Meta for the same conversion. No booking confirmation event without a provider webhook. No Google Ads standalone tag, enhanced conversions, server-side CAPI or provider account OAuth verification is included.

Official implementation references:
- https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic
- https://learn.microsoft.com/en-gb/clarity/setup-and-installation/clarity-consent-api-v2
- https://platform.claude.com/docs/en/about-claude/models/model-ids-and-versions

## Checks and limitations

Ran `scripts/test-integrations.cjs` with TypeScript and mocked Firestore/provider calls: public ID validation, fallback selection, GTM vs direct GA4, isolated merging, invalid URLs, unauthorized admin access, simulated successful and failed writes, simulated provider tests and health read. 190 source TS/TSX syntax checks passed; the pure validation/consent/track-event modules passed strict TypeScript typechecking. The prebuild placeholder check passed. Full Next.js type/build, browser/cookie testing, actual Firebase transactions, API delivery, AI generation and live provider events remain unverified in this environment. Do not treat this as a live integration audit.

Not included in this patch: global AI daily quotas, flexible cron provisioning, per-enquiry notification routing/template editor, automatic provider-side analytics/ownership verification, webhook delivery receipts, automatic log expiration, and provider OAuth. Existing public website design is retained, aside from updated cookie notice/footer link and enable/disable behavior. Review any independent changes made to overlapping files on GitHub.
