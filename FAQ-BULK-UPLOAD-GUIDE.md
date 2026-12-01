# SEO FAQ bulk upload

## Installation (required)
Copy the patch into your existing project root, retaining the folder paths. It adds `read-excel-file` version 9.2.0 to package.json. The existing package-lock.json was not regenerated because the npm registry was inaccessible in the implementation environment. On a machine with npm registry access, run:

```sh
npm install
npm run build
```

Commit the regenerated package-lock.json along with package.json before deploying (especially if CI runs npm ci). Deploy through your existing hosting workflow. The existing Firebase Admin credentials and admin email allowlist are required; no new Firebase configuration or rules are needed. No changes to live Firestore were made while creating this patch.

## Upload
1. Sign into `/admin/login`, then open `/admin/content/faqs`.
2. Download the provided template or use the original workbook. The worksheet must be named `FAQs`; first row headers are `Question`, `Answer`, `Order` (case-insensitive, order of columns can vary).
3. Choose a `.xlsx` file (1 MB, up to 200 data rows). Questions must have 1–200 characters, answers 1–800; Order is an integer, or blank (row-based default). Entirely blank rows are ignored.
4. Select Upload FAQs. Review the added, duplicate and invalid row counts. A valid duplicate is skipped even if its new answer/order differs. Matching ignores case, extra whitespace and terminal question/exclamation marks or periods; it does not identify paraphrases.
5. Open Manage SEO FAQs to edit/delete imported entries individually. Existing FAQs remain in their original admin list and are not updated by import. Imported FAQs are sorted by Order after existing FAQs on `/faq`.
6. Open `/faq` to verify questions. Upload the same workbook again: 0 should be added, and both original valid rows should be skipped (if both were imported the first time). Check the existing homepage, consulting and training FAQ sections are unchanged.

## SEO and data behavior
- New imported records are stored in a separate `seoFaqs` collection. The protected server action uses a Firestore transaction and create-only writes, checking existing database FAQs, currently active built-in fallback FAQs and prior SEO imports. Repeated questions in one file are also skipped.
- The `/faq` page is public and server-rendered; it is not linked in the public menu, and it is included in the sitemap. Questions and answers are accessible using accordion controls. Existing FAQs and imports are combined and deduplicated on the page. Existing page and chatbot FAQ readers are unchanged.
- Global `NEXT_PUBLIC_NOINDEX=true` still blocks indexing by design. Set the production domain via `NEXT_PUBLIC_SITE_URL` and check that global noindex is disabled before requesting indexing. Google decides whether to index/rank the page.
- Check that the sitemap includes `/faq` and submit it in Google Search Console. No guarantee of FAQ rich results or search ranking.

## Verification scope
Pure import tests and TypeScript/TSX syntax transpilation passed locally. Full type checking, the npm dependency installation, live browser behavior, real workbook parsing by the new Node library, and Firestore transaction integration still require testing in the actual project environment.

The full archive is based on the previous Courses + About update, not on any locally edited copy on your computer. Use the patch for preserving unrelated local edits. The shared FAQ heading also includes the previous requested font size/weight.
