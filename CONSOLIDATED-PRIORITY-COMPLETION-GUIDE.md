# Consolidated priority update — recovery, privacy, search and automation

## Install
This is one incremental patch for the previously delivered and user-reported deployed Priority Master Workspace (Media/SEO/Automation) release. It was developed against the latest available complete upload plus subsequent delivered patches, not a live GitHub checkout. Commit or back up your current working tree, inspect the diff, extract the ZIP into the project root, replacing the listed source files. Do not copy environment files, build output, or credentials. No new package dependencies or mandatory environment variables.

```bash
npm ci && node scripts/check-release.cjs
```
The release gate includes the new tests and runs a real TypeScript check and Next build after dependencies are installed. If any step fails, do not deploy. The isolated script checks passed locally using global TypeScript; full build could not run because `npm ci --offline` reported `ENOTCACHED` for zwitch 2.0.4. This is not a claim of a production-ready or complete platform.

## Content recovery and list export
- Admin > Content management > Content recovery. Blog posts and activities with normal lowercase slugs can be archived instead of deleted. The existing activity gallery dependency check is retained; remove/reassign gallery photos before archiving. Other collections retain their existing delete behavior.
- Existing blog/activity records edited through the shared Save action receive an atomic pre-edit snapshot. Opening a record's Revision history & private preview shows saved plain text and recent revisions. Restore replaces the active record with a private draft and snapshots its prior version. The current record must exist for revision restore. Trash restores only if the original ID is free, then removes the trash entry. No auto-publishing, including activity homepage/CV flags. Newly created records have no history until an edit. History does not cover bulk hiding, AI jobs, direct Firebase changes, or other editors. A revision snapshot is not a substitute for a database backup. It is limited to 850 KB serialized to leave room for Firestore metadata, and a failed archive/save rolls back. Plan explicit snapshot retention and storage costs before broad usage. No automatic permanent purge.
- Export filtered list CSV uses the already loaded admin list's ID, title, display details, status, rating and tags. This is not a full database backup or raw-content export. CSV cells are escaped, including common spreadsheet formula prefixes. Import the CSV into Excel as text if needed; treat untrusted CSV as untrusted data.

## Testimonials
- Approved submission records now retain the actual original rating, including when someone changes the form request directly. The private moderation record and public record are read in the same transaction, so stale edits cannot republish withdrawn feedback. A linked original approved submission is required. Legacy inconsistent manually created `submission-` records must be reviewed rather than bypassing consent checks.
- Admin > Testimonial approvals > Privacy requests. Verify the submitter's identity/request manually before applying. Remove portrait removes the active private/public copies and locks future portrait publication. Withdraw publication deletes the linked public record, removes the active private portrait and moves the original to Withdrawn status. Original text, contact details and rating remain private for review. This is not a full data-erasure request; backups, cached screenshots and other copies need separate retention procedures. Do not promise immediate removal from external search caches. A self-service withdrawal portal/email verification and automatic data-retention policy are not included.

## Search and related content
- Related activities are selected from actual published activities with matching category or organization, max three. Existing article and service recommendations preserved. Search retains exact relevance ranking and provides a limited one-character insertion, deletion or substitution fallback for title words when exact results are empty. No fuzzy search in private or body content. Existing 200-record per-type search capacity remains. No new ranking/citation guarantee. IndexNow still requires previous configuration and remains limited to manual URLs and the GEO publishing job.

## Automation Studio
Three configurable templates: pending testimonial count, new lead count, and due/overdue active CRM follow-up count (PKT). All generate private run results only. Each supports a threshold, manual execution and scheduled daily run when enabled. No email, publication, lead modification, or external side effect. For due follow-up counts, create a Firestore composite index on collection `leads`, fields `status` ascending, `followUpDate` ascending, collection scope, or use the exact index link from the Firebase error. The query excludes blank dates, converted and closed leads. Test with a saved follow-up before scheduling.

To schedule: keep existing `CRON_SECRET` private, set `AUTOMATION_DAILY_ENABLED=true` in production, add the following item to the existing `crons` array in `vercel.json` only if your plan supports the additional daily cron. Keep existing blog and IndexNow jobs. Redeploy, then enable the individual workflow in admin and verify an actual scheduled run. Do not replace the entire cron config.

```json
{"path":"/api/cron/automation","schedule":"0 6 * * *"}
```
The scheduler must send `Authorization: Bearer <CRON_SECRET>`. Manual run works without a scheduler. Existing daily deduplication and retry-on-failure behavior preserved. This is not yet a general-purpose n8n engine, graphical builder, webhook integration or multi-step workflow runner.

## Verification and scope boundaries
Locally: 30 selected script checks in check-release.cjs passed when run directly using global TypeScript. 288 TS/TSX syntax checks, 45 Next page contracts. Isolated mocks verified transaction rollback, revision restore, gallery guard, ID collision, admin authorization, original rating, portrait deletion, withdrawal, no re-publication, CSV escape, one-edit search and due follow-up counts. No live Firebase or browser verification for these changes. Existing footer duration, cookie consent component and branding were not changed.

Before production: confirm permissions and Firebase rules; run npm ci and full release gate; check public URLs, search, admin preview, rating lock, real restore on a disposable unpublished record, media library, cookie preferences (no automatic popup), footer (11s), and real scheduler. Back up data before testing privacy actions. Verify the actual source in GitHub and Vercel. No dependency security audit or production accessibility/performance audit performed in this pass.

Remaining: full page-by-page visual and accessibility QA; wider CMS revisions/preview, full content import/export and drag sorting, retention controls; self-service testimonial consent verification/withdrawal, email notifications and video submissions; advanced entity/knowledge graph and automatic indexing across all editors, advanced search indexing/autocomplete; general-purpose Automation Studio; Google Calendar/Meet, advanced CRM communications, email marketing, external analytics, AI spending controls, staff roles, broader audit logs, and managed backups. This patch does not claim these are complete. No dummy professional records created.
