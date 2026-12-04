# Release 06D — Entity schema, Google Search Console reporting, testimonial evidence

Baseline: Release 06C Full ZIP. Apply this patch after 06C. No dependency, Firebase rule, composite index or database migration changes. This release preserves existing public pages, CMS, CRM and workflow functionality. Search Console is opt-in and disabled by default.

## Deploy
1. Extract the patch at the repository root, including hidden `.env.example` (do not replace actual `.env.local` or production secrets). Commit matching files.
2. With dependencies installed, run `node scripts/test-search-console.cjs`, `node scripts/test-discovery.cjs`, `node scripts/test-testimonial-review-hotfix.cjs`, `npm run test:remaining`, `node scripts/check-app-contracts.cjs`, `npx tsc --noEmit`, and `npm run build`.
3. Deploy and check Home, About, one article, `/admin/seo/discovery`, `/admin/seo/search-console`, and `/admin/testimonial-submissions`. Confirm unauthenticated users cannot access admin data.

## Entity schema
Existing public entity settings remain the source of alternate name and official profiles. The Person identifier and WebSite publisher association now use the same saved settings on Home, About and articles. The existing About profile schema continues to describe the displayed expertise. The Entity & discovery admin screen previews the base JSON-LD emitted on those pages. Only enter accurate, public details and verified official profiles. Existing public contact fields remain public; do not enter private addresses or contact information. Changes to the public entity invalidate Home, About, Contact and article routes. Validate rendered markup with https://validator.schema.org/; this is not a Google Knowledge Panel, a guarantee of indexing, or an AI ranking signal.

## Search Console setup (optional)
The admin report is read-only and fetched only when the admin selects Load report or Refresh report. No credentials or OAuth tokens are sent to the browser, persisted in Firestore, or printed. It supports the exact production HTTPS URL-prefix property, including its trailing slash; domain properties are not supported in this release. Preview/noindex disables requests.

1. Verify the production URL-prefix property in Search Console. Confirm `NEXT_PUBLIC_SITE_URL` points to its canonical origin (e.g. `https://itsabdullahnaveed.vercel.app` if that is the actual production origin).
2. In a Google Cloud project you control, enable the Search Console API. Create a dedicated service account with no unrelated roles. Add its email to that exact Search Console property with the least access needed to read performance reports (start with Restricted). If access is denied, review the required permissions in Search Console before increasing access. Never reuse the Firebase service account for this feature.
3. If permitted by your organization, create a service account key. Store only in Vercel **Production** server environment variables; do not commit credentials or place them in NEXT_PUBLIC variables. Rotate/revoke as needed. If service account key creation is prohibited, leave the integration disabled; workload federation is not implemented here.

```
SEARCH_CONSOLE_ENABLED=true
SEARCH_CONSOLE_PROPERTY=https://itsabdullahnaveed.vercel.app/
SEARCH_CONSOLE_CLIENT_EMAIL=<dedicated service account email>
SEARCH_CONSOLE_PRIVATE_KEY=<private key PEM, literal or escaped newlines>
```

4. Redeploy. Open `/admin/seo/search-console` and Load report. The report queries finalized web-search data for 28 Pacific-calendar days, ending three calendar days before today. It displays provider aggregate clicks, impressions, CTR, average position, and up to 25 top queries/pages each. No rows is not the same as unavailable data. Provider errors are displayed without secrets. The report does not expose Google indexing status, submit URLs, track AI citations, or provide full historical data. Google may omit low-volume rows. Google API quota and access limits apply.
5. Disable using `SEARCH_CONSOLE_ENABLED=false` and redeploy. For actual reporting access or indexing checks, use Google Search Console directly.

Implementation references:
- https://developers.google.com/webmaster-tools/v1/searchanalytics/query
- https://developers.google.com/identity/protocols/oauth2/service-account

## Testimonial identity evidence
Open the private submission inbox, expand Manual identity verification, choose the evidence actually checked (email reply, existing student/client record, or direct confirmation), confirm, and save. To revoke the attestation, use Clear existing verification. The latest private record contains the method/state, admin actor UID and server timestamp. The original submission and moderation state are untouched. No verification is made public; no email is sent; mailbox ownership is not automatically verified. Existing review notification consent, photo privacy, publication decisions and withdrawal controls remain unchanged. Do not record a confirmation without independent evidence. Withdrawn submissions cannot be newly verified. Test both positive and negative ratings.

## Validation and rollback
Local offline tests cover exact property and preview guards, signed read-only JWT verification, mocked Google requests and errors, entity schema, private manual verification, transaction rollback and existing moderation. Full production build remains blocked locally by unavailable `zwitch@2.0.4` npm cache; live Google and Firebase not tested. Use staging/production Vercel build logs and authorized manual tests. Revert this commit to restore prior code; prior testimonial verification records remain private in Firestore and no migration is needed. Disable and revoke the dedicated Google credentials when not needed.

Remaining: automated opt-in email verification, public video submissions, advanced external workflow connectors and visual canvas, calendar two-way sync, marketing campaigns, role-based staff permissions, universal backups, live testing and final audit.
