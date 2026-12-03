# Master update: cookie preferences + CRM foundation

Baseline: last uploaded complete repository with Final-UI-UX-2X-Footer-Consolidated.zip applied. This is a changed-files patch, not a full repository replacement. If the prior consolidated update was not deployed, apply it first. Back up or commit the existing working tree before merging. Do not upload a ZIP, node_modules, .next or environment files to GitHub. No npm dependencies or new environment variables are required.

## Cookie behavior
The full cookie preferences dialog never opens automatically, including when tracking identifiers are configured. Use the Cookie preferences link in the footer. Native dialog supports Escape, explicit close, keyboard focus containment and focus return. Closing without choosing does not grant permission. Existing stored choices under `site-cookie-preferences-v2` are preserved. Analytics and marketing tracking configured through ConsentTracking still require explicit permission; reject optional is equally available. Changing saved permissions reloads the document and sends supported provider consent updates. This does not guarantee deletion of old third-party cookies or control independently embedded third-party media. Ensure your privacy/consent notices are appropriate for the jurisdictions you serve. No legal compliance claim is made.

## CRM
Admin → Leads (existing route `/admin/leads`). Existing lead IDs, original submitted contact details, source, enrollment data and notification status remain unchanged. Six pipeline stages: new, contacted, qualified, proposal_sent, converted, closed. Existing status values remain compatible. Priority, follow-up date (Pakistan time) and editable private notes are optional. Concurrent edits are protected by a transaction revision; a stale submission is rejected. Previous/next cursor navigation retrieves 25 records per page, without the previous 100-record cap. Original lead data with missing createdAt is excluded by the chronological query (same as before); status filters match saved status values exactly. New records already have `createdAt` and `status` from the existing public contact endpoint. No backfill or data deletion runs. Existing direct detail links still work. Saving returns to the selected record in the all-requests view. Existing explicit delete is permanent and requires confirmation. This is not yet a visual Kanban, communication history, export, calendar or automated reminder module.

## Firestore indexes (create before using filtered views)
The unfiltered list uses the existing createdAt descending index. For status and enrollment combinations create these composite indexes in Firebase Console → Firestore Database → Indexes → Composite → Add index. Use collection ID `leads`, query scope Collection. Keep existing indexes and rules intact. Do not deploy a replacement index configuration or delete existing indexes.

| Index | Fields in order |
| --- | --- |
| Status | status Ascending, createdAt Descending |
| Enrollment | intent Ascending, createdAt Descending |
| Combined | status Ascending, intent Ascending, createdAt Descending |

Wait until the indexes are enabled before testing filters. If Firestore reports an additional missing index, follow its generated console instructions; the exact live configuration has not been checked. The UI provides a readable error if a list query fails. Firestore uses document snapshot cursors including the implicit document-ID tie-breaker. Official docs: https://firebase.google.com/docs/firestore/query-data/query-cursors and https://firebase.google.com/docs/firestore/query-data/indexing .

## Installation / tests
Merge the changed/new source and script files plus the guide into the existing project root. Use `git diff` to check that unrelated work is not overwritten. If `scripts/check-release.cjs` has newer custom tests, append `test-cookie-crm.cjs` to the existing list rather than replacing it.

```sh
npm ci && node scripts/test-cookie-crm.cjs && node scripts/check-app-contracts.cjs && node scripts/check-release.cjs
```

If the older release gate is missing dependencies or scripts, restore them rather than treating the missing tests as passing. Run `npx tsc --noEmit && npm run build` separately if diagnosing. Commit only after successful build and tests.

## Manual verification after staging deploy
1. In a fresh browser profile, load homepage with tracking configured. No automatic dialog. Verify configured optional tracking network requests are absent before consent. Footer link opens settings; Escape/close leave preferences unchanged. Choose reject, accept, and revoke; check actual network requests and persisted preferences. Test mobile and keyboard navigation.
2. Sign in as an admin, open Leads. Use filters after indexes are ready. Check first/next/previous and direct links. Update an existing lead's stage/priority/date/notes; verify original fields remain unchanged. Open in two tabs and check stale updates fail. Test with a separate non-production database. Confirm unauthorized users cannot access lead details or actions.
3. Check existing footer marquee, testimonial photo privacy, appointment and enrollment workflows. No new fake content is added by this patch.

## Verification limits
Tests run against actual source with mocked Firestore and a hook harness for cookie state, not a live Firebase instance or real browser. The enrollment regression now checks the URL helper wiring rather than the previous literal URL, with the generated URL asserted in the new test. Source syntax/page contracts pass; full production build cannot be verified without local dependencies. The previous consolidated source is the baseline, not a fresh live GitHub checkout. Live indexes and browser tests are still required.

## Rollback
Revert the patch commit (do not reset other work). New optional CRM fields are retained in Firestore. Older CRM code does not recognize new stages, so before reverting on a live database, manually review affected statuses or preserve the new lead page; do not delete or rewrite data automatically. No rules or existing indexes are changed by this patch.
