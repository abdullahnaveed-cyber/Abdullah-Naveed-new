# Testimonial build hotfix

Apply on top of the already installed Testimonial-Photo-Privacy-Fix.zip (commit ba09d37 or its successor). This is an overlay, not a complete repository. Back up or commit current changes first. Extract into the repository root, preserving paths. No package or environment changes are needed.

## Files
- `app/admin/(protected)/testimonial-submissions/actions.ts`: replacement actions, both exported; authenticates admin before writes.
- `lib/testimonial-review.ts`: transactional pending edits, approval and rejection, using the privacy-aware validator. Existing public submission/rate-limit implementation in `lib/testimonial-inbox.ts` is left intact.
- `lib/testimonial-submissions.ts`: identical copy from the uploaded privacy patch.
- `scripts/test-testimonial-submissions.cjs`: existing integration regression script, updated to exercise the actual moderation module used by the new actions.
- `scripts/test-testimonial-review-hotfix.cjs`: focused, credential-free mocked tests.

## Verify from repo root (Codespaces)

```bash
node scripts/test-testimonial-review-hotfix.cjs
node scripts/test-testimonial-submissions.cjs
node scripts/test-admin-dashboard.cjs
npx tsc --noEmit
npm run build
```

Only commit/push when all tests pass. In staging, submit test reviews with a public photo, private photo, and no photo; edit a pending review, approve, reject, and confirm a private photo is absent from public record and cannot be restored via the general editor. Confirm Firestore rules block client access to private submissions.

## Verification and limits
The focused mock suite passed locally, as did strict TypeScript checking of the new actions and moderation module against declared mock dependencies. The supplied archive does not include the whole repository, the actual admin authentication module, or the original moderation actions/inbox implementation. This hotfix implements the expected contract from the supplied page and test scripts (`requireAdmin()` returning an object with `uid`, Firestore collections and deterministic public IDs). Full Next.js build, live Firebase, and existing integration suite require the actual repo and installed dependencies; these were not run locally. If the full repository has additional callers of the old moderation functions or different audit requirements, review those before deploying. No existing database records are changed by copying the files.
