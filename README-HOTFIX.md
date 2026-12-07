# Phase 5 Vercel build hotfix
Target: main commit 5c86a08357d6dd2ff3db019f9da31ca588284238.
Replace ONLY lib/discovery-policy.ts in the repository root (scripts/test-discovery-hotfix.cjs is optional). The original Phase 4 file (Git blob 401c9d30613515b60560e9e5a1bae7eaea98ed9b) is restored verbatim, followed by both Phase 5 helpers (blob ff88ab1f0062cc1d2ad29931124bcd08a5d30312). Do not replace it with the original Phase 5 ZIP copy again.
Commit and redeploy. No package, environment, database, or About page changes.
Verification: strict TypeScript compilation of merged policy, isolated TypeScript reproduction of missing-export and implicit-any errors before fix and no errors after fix, offline compatibility tests. Full Next.js build not run in this environment. If a new build error appears, share the first error and import trace.
