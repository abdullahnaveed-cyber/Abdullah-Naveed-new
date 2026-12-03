# FAQ bulk import — flexible workbooks

Apply these changed files to the current GitHub project root, preserving paths. Do not restore old package.json or package-lock.json. The current deployed importer already uses read-excel-file v9; the patch uses its browser entry and does not add dependencies. If dependency installation has already succeeded in Codespaces, no reinstall is necessary.

Run:

```bash
node scripts/test-faq-import.cjs && node scripts/check-app-contracts.cjs && npx tsc --noEmit && npm run build
```

Commit/push only when the full checks pass. Full dependency-based build and actual XLSX browser parsing were not run in the patch environment (project dependencies unavailable); the tests exercise pure parser and mocked database transactions, not real Firebase or browser integration.

## Usage

1. Open the existing SEO FAQ bulk importer in admin. Choose a valid `.xlsx` workbook. The sample template is optional.
2. The importer detects common Question/Answer headers within the first 50 rows; choose another worksheet, map columns manually, and set the first data row if needed. For headerless files use row 1. Order is optional and defaults to 10, 20, 30, etc. within the chosen sheet.
3. Review the valid/invalid row counts and first three valid records, then click Import. Only the chosen worksheet is imported per run. For another worksheet, select it and repeat. Existing regular and SEO FAQ questions are skipped using the existing normalization rules.
4. Keep the browser tab open. The workbook is parsed locally and sent as sequential 100-record transactions. There is no fixed 200-row or 1 MB workbook cap. Browser memory, network, Firebase quotas, transaction limits and billing still apply. Large imports are not a single all-or-nothing transaction: previously confirmed batches remain saved. If interrupted, retry the same file and mapping to skip saved rows and finish the rest.
5. Invalid rows are reported and not inserted. Existing per-record limits (question 200 characters, answer 800 characters, valid whole-number order) remain aligned with the manual admin editor. `.xls`, CSV and encrypted workbooks are not supported by this patch.

No existing records are overwritten, deleted or inserted automatically. The new importer writes to `seoFaqs` only; public display remains `/faq`. Authentication is checked for each batch. No new environment variables or Firebase collections are required. Each batch reads both FAQ collections to preserve duplicate detection; very large collections may increase read cost or reach Firestore transaction limits.
