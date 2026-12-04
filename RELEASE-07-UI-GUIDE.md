# Release 07.1 — Approved header and admin dashboard refresh

Base: Release 07.0 Master Full. No changes to database queries, auth rules, API routes, stored data, package dependencies, or environment variables in this UI-only update.

## Public header
- Continuous frosted glass capsule from logo through desktop booking CTA.
- Booking CTA uses the exact solid background #CC991D and dark text. Original editable label, URL and tracking identifier are retained.
- Public header search shortcut removed. The existing /search route and admin module search are intentionally retained.
- Below 1280px, only logo and hamburger are in the top row; booking CTA is highlighted at the bottom of the menu. The menu is inert while closed, closes on route change, outside pointer press and Escape, and uses opacity/transform transitions.
- Existing scroll-down hide/scroll-up show behavior preserved. Existing logo image and logo setting remain in use, with the visible height capped to fit the capsule.

## Admin workspace
- Dark sidebar, light rounded workspace, light sticky toolbar, updated dashboard metric cards and lead rows. All original navigation entries, account menu, search, sign-out, quick actions, lead status, counts and integration configuration remain.
- Mobile drawer has slide/fade transition, background inert while open and scroll lock. Reduced-motion CSS respected.
- Sidebar uses a branded A mark; no mock revenue, charts, clients or fabricated data have been added. Existing aggregate dashboard counts are unchanged.
- Staff and standalone visual editor layouts are not redesigned by this patch; the shared protected admin shell is the scope.

## Deploy
If Release 07.0 Master is already applied, use the 07.1 UI patch and overwrite matching files. If not, use the cumulative 07.1 patch (relative to Release 06E) or the full source. Do not replace environment values or delete unrelated repository files. No database migration is required for this UI update.

Run `npm ci`, `node scripts/test-header-dashboard-refresh.cjs`, `node scripts/test-ui-experience.cjs`, `npm run check:release` in the normal dependency-enabled environment. Verify the deployment before promoting to production.

## Verification
Locally: mocked header render and interaction test, existing UI and search tests, master and remaining-development mocked regressions, CSS parser, placeholder check, TS/TSX syntax and 63 page contract audit passed. Full dependency-backed TypeScript/build and live browser/Firebase verification remain unverified in this environment. Test at 320, 375, 768, 1024, 1280 and 1440px; check keyboard focus, menu open/close and booking target, reduced motion, admin search, drawer and every existing module. Existing master release's integration activation and limitations remain unchanged.
