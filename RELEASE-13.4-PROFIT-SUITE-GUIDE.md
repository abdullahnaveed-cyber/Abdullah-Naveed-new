# Release 13.4 — Multi-Business Profit Calculator Suite

## Install
Apply this root-relative cumulative patch to Release 13.0 or newer (includes 13.1–13.3). Replace all matching files in the repository; do not apply old `site-copy.patch`. Commit the entire patch together. No new dependencies, environment variables or database migrations. Do not overwrite live Firebase records.

## Visibility
Admin → Profit Calculator (`/admin/profit-calculator`). The existing `pages/profit-calculator` document is retained. Its `visible` field is the master switch; nested `calculatorModes` boolean flags are separately merged. Missing or non-boolean flags are disabled. Even an already enabled 13.3 master flag does not publish any calculator until its new individual flag is explicitly enabled. E-Commerce additionally requires an enabled selling model. Enable desired types, then master. Disable master to hide all. No active public model means the direct public route returns not found, noindex metadata, no footer link and no sitemap entry. Public route is dynamic; footer and sitemap are revalidated on admin saves. Already loaded browser tabs or external search caches may retain prior content. This controls published UI, not confidentiality of client-side formula code.

## Calculations
Eight types: e-commerce, general, service, manufacturing, food, import/export, SaaS, digital. Seven editable fee/fulfilment models: Shopify, Daraz, Amazon (FBA/FBM), dropshipping, COD, own website and wholesale. Fees are user-entered, not official rate tables. All inputs use the same reporting period (daily/monthly/yearly; SaaS monthly). Currency denomination changes do not convert values; trade uses a manually entered exchange rate. E-commerce and digital refunds reduce recognized revenue; e-commerce returned inventory assumed recoverable unless return loss entered. Fees on retained sales, packaging/shipping on dispatched units. Manufacturing and trade allocate inventory cost to sold units; unsold inventory is not expensed. Production and landed cost per unit and break-even assume constant cost and available capacity. SaaS MRR, ARR run rate, CAC, LTV and payback are estimates; undefined ratios show Not available. Tax is a user-entered estimate, not a statutory calculation. Targets use fixed overhead and constant input assumptions; target revenues for general/service assume costs held constant. Results rounded to two decimals; expected return counts can be fractional. Large calculations outside supported precision are rejected. No business data is saved or sent by calculator.

## Exports
Download PDF creates an actual paginated PDF in browser, CSV is Excel-compatible (not native XLSX), and Print report invokes browser print. PDF is a text report containing inputs, results and assumptions; chart is shown in UI. No server report upload. Switch business/model/period resets current amounts intentionally; reset clears entered amounts. Currency selection retained. The public site branding and existing navigation remain unchanged except conditional footer visibility inherited from 13.3.

## Tests performed
- `node scripts/test-profit-suite.cjs`: eight formulas, seven model-specific fees, target price/profit, zero cases, invalid inputs, visibility and PDF/CSV generation.
- `node scripts/test-profit-calculator.cjs`: legacy calculator formula regression, public route, admin action authorization and visibility, footer and sitemap (mock database).
- `node scripts/test-private-faq.cjs`, `node scripts/test-blog-redesign.cjs`: pass with updated sitemap import.
- `node scripts/test-consulting-types.cjs`, `node scripts/test-footer-hierarchy.cjs`, `node scripts/test-shared-page-heroes.cjs`, `node scripts/test-hero-reflow.cjs`: pass.
- `node scripts/check-app-contracts.cjs`: 379 TS/TSX files and 67 page contracts; source checks only.
- Strict TypeScript check on pure calculation and report modules, CSS parsing, placeholder check and PDF parser/text extraction: pass.

## Deployment verification
Full Next.js build and authenticated Firebase writes not run locally: dependencies unavailable. On Vercel verify build; log into admin, check all types privately, try PDF/CSV export and print, confirm public URL 404, enable one type and master, verify only that type appears, disable master again. Test one ecommerce model independently. Inspect footer and sitemap after changes. Do not enable public calculators until desired. No live writes/deployment performed by this release.
