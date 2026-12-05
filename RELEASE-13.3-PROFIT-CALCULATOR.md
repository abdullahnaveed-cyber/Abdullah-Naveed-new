# Release 13.3 — Private-first Profit Calculator

Install by extracting this root-relative ZIP into the existing GitHub repository. It includes the Release 13.2 consulting/type fix and 13.1 navigation polish, plus this feature. No npm dependencies, environment variables, migrations, or seed writes are required.

## Admin controls

1. Sign in at `/admin` as an administrator.
2. Open **Profit calculator** in the Workspace sidebar (`/admin/profit-calculator`).
3. Use the private calculator preview. By default, a missing Firestore `pages/profit-calculator` document, an absent flag, a non-boolean value or `visible:false` blocks the public route. An unreadable record also blocks the public route.
4. Click **Make visible** only when ready. This writes the explicit boolean flag to that one page document with merge enabled. It adds a conditional footer link and sitemap entry (unless global indexing is disabled or an active redirect excludes it). The main header is unchanged.
5. Click **Hide from public** to block new public requests and remove the link/sitemap entry. The app invalidates relevant Next.js caches. Already-loaded pages, browser history, or search engine copies may remain until refreshed/re-crawled; hiding does not erase previously published copies.

## Model

Currency defaults to PKR; currency choices change the display unit, not exchange rates. Monthly revenue = unit price × units. Variable costs = (product + packaging + shipping + other + fee) × units. The fee is a percentage of selling price, rounded per unit. Monthly profit = revenue − variable costs − fixed expenses. Margin = profit / revenue. Product markup excludes other expenses. Break-even = ceiling(fixed expenses / contribution per unit), when positive contribution exists; zero fixed expenses means zero units cover fixed costs. Inputs are bounded and non-negative, with whole-unit sales volume. Calculations run locally in React and the calculator itself does not save or submit inputs. This is a planning estimate, not a tax/accounting model.

## Local verification

- `node scripts/test-profit-calculator.cjs` — arithmetic and mocked route/authorization/sitemap checks
- `node scripts/test-footer-hierarchy.cjs`
- `node scripts/test-seo-health.cjs`
- `node scripts/test-private-faq.cjs`
- `node scripts/test-header-dashboard-refresh.cjs`
- `node scripts/test-consulting-types.cjs`
- `node scripts/check-app-contracts.cjs` — 377 TS/TSX files, 67 page contracts
- `node scripts/check-todo.mjs`

These checks passed locally. Full Next.js build, real Firebase writes, and browser rendering were not verified because local project dependencies are unavailable. After deployment, verify the public URL while logged out (hidden), check admin preview, publish only when appropriate, verify the conditional link/sitemap, and hide again if desired. No live data was modified during development.
