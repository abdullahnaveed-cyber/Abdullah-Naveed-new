# Release 06E — Security, limited staff access and content backups

Base: Release 06D Full. Apply the patch from the repository root (no extra parent folder). Existing administrator access, site design, content, database rules and provider settings are preserved. No new npm dependencies, data migration or composite Firestore indexes are required.

## Deployment

1. Commit the current working release before applying the patch. Keep existing production environment variables unchanged.
2. Replace matching files and add the new files listed in RELEASE-06E-CHANGED-FILES.txt.
3. Run `npm ci`, `npm run test:security-release`, `npm run test:remaining`, and `npm run build`. Deploy a preview first if possible.
4. Verify the existing administrator can log in, browse the dashboard, edit/recover a noncritical draft, and sign out. Confirm `/api/admin/me` returns admin only for the administrator. Test on a real browser with the production domain (session origin checks are now enforced).
5. Open `/admin/security` to find audit, backup and staff overview links.

## Optional read-only staff

- Create a separate Firebase Authentication user and record its UID. Do not add that user's email to ADMIN_EMAILS.
- Set server-only `STAFF_UIDS` to a comma-separated list of these UIDs. Leave blank to disable staff. Redeploy. Staff use the existing `/admin/login` form and are directed to `/admin/staff`.
- Staff can see four aggregate collection counts only. They cannot access full CRM, appointments, unpublished content, settings, exports, admin actions or editor APIs. Existing ADMIN_EMAILS accounts remain full administrators. An account matching both lists has administrator precedence.
- Test with a staff account and verify `/admin`, `/admin/editor`, `/api/admin/me`, and `/api/admin/content-backup?collection=posts` do not grant privileged access; test sign out and removal from STAFF_UIDS. Disable or revoke compromised accounts in Firebase. Do not grant staff the Firebase service-account credentials or console access.
- Optional `ADMIN_REQUIRE_VERIFIED_EMAIL=true` enforces verified email for existing admins. Do not enable it until each administrator has verified their email and signed in again. Leave it unset/false for compatibility. Disable public Firebase sign-up where possible. Existing administrator authentication is still email-allowlist based unless stricter verification is enabled.
- This is a two-tier access model, not per-module Editor/Manager roles, write delegation, or a staff account provisioning UI.

## Administrative audit

`/admin/security/audit` displays the latest 50 events: session creation, versioned content edit/archive/restore/revision restore, and content backup exports. Content recovery events commit atomically with the underlying change. Session logging is best effort and does not block login during an audit storage outage. Backup export requires an audit write before it returns the attachment. No raw content, record IDs, customer data, passwords, IPs, or provider credentials are included. The private Firebase UID is recorded. Enable Firestore TTL on `adminAuditEvents.expiresAt` for approximate 90-day retention; without TTL, records are not automatically removed. This is not a comprehensive or tamper-proof audit log, and pre-release activity is not recorded.

## Private content backup

Open `/admin/security/backup`. Seven supported content collections: posts, activities, affiliations, faqs, seoFaqs, services and problems. Select a collection and download the JSON batch. Each batch has up to five records and 2.8 MB of JSON; use its `next` cursor to continue until null. Files contain document IDs and JSON representations of the document fields, including draft and potentially media data. This is an admin-only, private, no-store download. Keep the export in secure storage, not the public repository. Large or unsupported records return a controlled error. The export is not transactionally consistent across pages, does not preserve every Firestore-native type, and has no automatic import/restore button. Existing draft transfer and revision recovery remain available. Leads, testimonials, appointments, credentials, other collections, subcollections, and external media are not backed up by this feature. For full disaster recovery, configure managed Firestore backups, separate media and secret backups, and test restoration into an isolated database. No automatic database backup schedule is created by this release.

## Verification and rollback

Offline tests: `npm run test:security-release` (three groups); `npm run test:remaining` (ten groups). Existing privacy recovery and request-security tests also pass against mocked stores. Static syntax/local import and page contract checks pass. Targeted strict TypeScript checks use mocked external declarations. Full build remains unverified in the authoring environment because `zwitch@2.0.4` is not in the npm cache. No live accounts, Firestore or Vercel deployment were changed. Verify full production build and real account isolation before enabling staff access.

Rollback by reverting the 06E commit and redeploying. Remove optional STAFF_UIDS and ADMIN_REQUIRE_VERIFIED_EMAIL if necessary. The new audit collection can remain private; do not delete audit data as part of routine rollback. Existing content and revisions are unchanged by rollback.
