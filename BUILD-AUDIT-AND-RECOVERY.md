# Build audit and recovery patch

## Scope
Audited the local accumulated project snapshot and the two Vercel logs supplied for commits `74dacde` and `57ab4e4`. The actual remote commits could not be fetched; npm registry and GitHub DNS access were unavailable. The supplied logs show successful bundling, followed by a Next.js 15 PageProps type failure in `app/training/page.tsx`.

## Files in this patch
- `app/training/page.tsx`: corrected required page props; retains enrollment UI and current metadata. This is byte-identical to the corrected file previously supplied. The logs still show the old optional parameter, so confirm the real committed file before deploying.
- `lib/problems.ts`: restore the existing ProblemItems export and Firestore-first behavior from Problem-Cards-Sync-Fix. The audited local snapshot was missing that export and overwrote saved content with legacy editor values.
- `app/admin/(protected)/home/actions.ts`: restore the existing authenticated showHomeTestimonials action from Homepage-Polish-CaseStudy-Testimonials-Fix. It removes only testimonials from the hidden section list using a transaction and preserves other settings.
- `scripts/check-app-contracts.cjs`: isolated Next.js-style PageProps type constraint, local named imports/exports and syntax audit. This checks actual source modules, not generated Next.js types. It is not a full build or lint check.
- `scripts/test-restored-home-helpers.cjs`: mocked regression checks for the restored helpers.

## Installation
Extract into the repository root, not a nested folder. Verify `app/training/page.tsx` has the required signature:

```tsx
export default async function TrainingPage({ searchParams }: { searchParams: Promise<{ course?: string | string[] }> }) {
```

Do not leave `searchParams?` or `= {}` on the function parameter. Do not change the rest of the page. If your actual repository has custom modifications to these three files, merge the corrections rather than overwrite them.

Run from the repository root where Node and npm have access to the npm registry:

```bash
npm ci
node scripts/check-app-contracts.cjs
node scripts/test-restored-home-helpers.cjs
node scripts/test-appointments.cjs
node scripts/test-enrollment.cjs
npm run build
```

Only if these pass:

```bash
git add app/training/page.tsx lib/problems.ts 'app/admin/(protected)/home/actions.ts' scripts/check-app-contracts.cjs scripts/test-restored-home-helpers.cjs BUILD-AUDIT-AND-RECOVERY.md
git diff --cached --stat
git commit -m "Fix page prop contracts and restore home content helpers"
git push origin main
```

On Vercel, deploy the newly pushed commit rather than redeploying an older commit. Check its actual commit SHA and the GitHub file in that commit. If necessary, disable the existing build cache for one redeploy. Do not bypass type checking using `ignoreBuildErrors`.

## Actual verification in the local environment
- 213 TypeScript/TSX files passed syntax and local named-import/export checks; 30 page contracts passed the isolated check (including metadata signatures where present).
- Reintroduced the original optional training signature temporarily: the audit failed with the same TS2344 error as Vercel. Restored corrected file and reran: passed.
- Appointment, enrollment, restored helper and home upgrade mock tests passed.
- On the initial 20 legacy test-script run, 12 passed; eight could not complete because old mock loaders lacked newer imports or `react-icons/fa` was not installed. Blocked scripts: about, blog-redesign, consulting, contact-redesign, filled-icons, home-polish, training, work-page. These are not verified passing.
- `npm run build` reached prebuild (passed), but failed to start Next.js (`next: not found`, exit 127). Local dependencies are absent, and registry/GitHub connection was unavailable. The full dependency-aware TypeScript check, Next.js generated type checks, production build, and live provider functionality are **not verified**.

No database migrations, dependency modifications, type checking bypass, or UI redesign are included. Local snapshot differences may not be present in the deployed branch. A fresh ZIP of the actual GitHub main branch would allow a precise comparison if the error persists.
