# Release 06A-01 — Vercel TypeScript hotfix

Base: Release 06A; reported Vercel commit 0d174fb.

Root cause: Firestore document fields are dynamically typed. The custom workflow history indexed a `Record<Workflow,string>` with `step.source` from a dynamically typed array. The fix validates persisted history steps and returns typed workflow keys. Two other history views now narrow unknown local values before indexing their label maps. No schema, environment, dependency, or deployment config changes.

## Installation
Extract this patch at the existing repository root. Replace the matching files, retaining the existing directory structure. Commit and push the changes to the main branch, then verify the Vercel build. Do not disable type checking. If testing locally: `npm ci`, `npm run test:remaining`, `npx tsc --noEmit`, `npm run build`.

## Verification in the editing environment
- Six mocked regression test groups passed, including new malformed history tests.
- Strict TypeScript checks of workflow/CRM policy modules passed.
- Targeted semantic checks of the three changed pages passed using minimal mocked Next/React/Firebase declarations.
- Static checks: 305 TS/TSX files and 49 page contracts passed.
- Placeholder scan passed.
- Full application type checking and Next production build could not run: required dependencies are absent and npm registry DNS is unavailable. The next Vercel build remains the production verification gate.

## Changed files
- `app/admin/(protected)/automation/builder/page.tsx`
- `app/admin/(protected)/automation/page.tsx`
- `app/admin/(protected)/leads/pipeline/page.tsx`
- `lib/custom-automation-policy.ts`
- `scripts/test-remaining-development.cjs`
- `HOTFIX-06A-01.md`
