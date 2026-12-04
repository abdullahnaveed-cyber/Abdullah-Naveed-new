# Release 06F — Visual workflow editor and inbound webhook

Base: deployed Release 06E. No dependencies, new composite indexes, data migration, or Firestore rule changes. Existing manual and daily workflows remain supported. Existing records without `webhookEnabled` default to disabled.

## Deployment

1. Apply patch files at repository root; preserve production environment variables and Firebase data. Commit and push; confirm Vercel build succeeds. Alternatively use the full source archive (contains the previous releases).
2. Open `/admin/automation/builder` as an administrator. Create a test workflow with a non-sensitive name, one condition and daily/webhook disabled. Add, remove and move nodes using the keyboard-accessible controls. Save; run manually; inspect execution history. Test edit and delete. Existing workflows should still load.
3. Verify admin and staff sign-in and permissions, daily automation (if enabled), and existing content and CRM pages.
4. Webhook remains globally disabled unless explicitly configured. To enable, generate a dedicated 256-bit token locally using `openssl rand -hex 32` and store it as a server-only Vercel secret named `AUTOMATION_WEBHOOK_SECRET` (64 hex characters). Never use `NEXT_PUBLIC_`, put it in a URL, commit it, or share the token with clients. Set `AUTOMATION_WEBHOOK_ENABLED=true` in Production only and redeploy. Preview environments reject webhook requests. Disable the flag to stop the connector; rotate the secret if compromised.
5. In the workflow editor, enable Authenticated external webhook for the intended workflow, save, and copy its displayed workflow ID. A trusted external system (e.g. a server-side HTTP action) can call the endpoint below. Use a dedicated external secret store. The single shared webhook token authorizes any webhook-enabled workflow; do not distribute it to untrusted parties. This endpoint does not create or update CRM records or send messages.

```bash
# AUTOMATION_WEBHOOK_SECRET and WORKFLOW_ID must already be set securely in your local environment.
curl --fail-with-body -X POST 'https://itsabdullahnaveed.vercel.app/api/automation/webhook' \
  -H "Authorization: Bearer $AUTOMATION_WEBHOOK_SECRET" \
  -H 'Content-Type: application/json' \
  --data "{\"workflowId\":\"$WORKFLOW_ID\",\"eventId\":\"test_event_001\"}"
```

Use a stable opaque non-personal event ID for each distinct external event and reuse it on retries. IDs accept ASCII letters/digits, underscore and hyphen. An accepted response (HTTP 200) is the same for new and duplicate events; it does not expose workflow outcomes or counts. The admin history is the verification source. Duplicate run records are prevented transactionally as long as the run record remains. Retries may still perform count reads and consume quota. HTTP 400/413/415 means invalid payload; 401 wrong secret; 404 disabled/missing configuration; 409 configuration changed; 429 quota limit; 503 transient failure. Respect Retry-After and use bounded exponential backoff. Default quota: 10 authenticated valid calls per visitor bucket per 10 minutes and 100 per UTC day globally, including duplicates and disabled workflow requests. No payload beyond two IDs (1 KiB limit), arbitrary remote URLs or public results. The connector writes private execution records only; no outbound action, custom schedule, free-form graph, or automatic provider-specific OAuth is implemented. The daily digest includes scheduled runs only as before.

## Testing

- `npm ci`
- `npm run test:remaining` (11 mocked regression groups including webhook and visual editor form contract)
- `node scripts/test-request-security.cjs`
- `npm run test:security-release`
- `node scripts/check-app-contracts.cjs`
- `npm run check:release`

Local checks: 323 source files and 53 page contracts passed static checks, all 11 remaining-development groups passed, request security and three 06E security groups passed, and 7 targeted files passed strict TypeScript with mocked external declarations. Placeholder check passed. Full dependency-backed typecheck and production build were blocked by offline npm cache missing zwitch@2.0.4. No live Firebase writes, browser interaction, provider connection, or production webhook traffic was tested. Staging verification is required.

## Rollback

Disable `AUTOMATION_WEBHOOK_ENABLED` and redeploy. Revert the Release 06F commit if necessary. Existing workflow conditions are unchanged; extra optional `webhookEnabled` fields and private webhook run records can remain. Do not delete history just to roll back. Old versions do not execute webhook triggers. No data migration is required.
