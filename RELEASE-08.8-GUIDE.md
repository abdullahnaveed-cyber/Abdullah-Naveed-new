# Release 08.8 — Social Brand Icon Manager and glass navigation

Base: Release 08.6 Full with Release 08.7 CSS applied. The patch can be applied to either 08.6 or 08.7. It preserves the original footer layout, 11s marquee, no Pause/Resume control, golden #CC991D circle and inherited footer background glyph color.

## Admin setup

1. Deploy the patch to the existing repository root (including the hidden `.github` directory). Preserve all existing Firebase and Vercel environment values.
2. Sign in as an administrator. Navigate to **Site settings → Contact and social → Social Media Icon Manager**, or `/admin/settings/social-icons`.
3. Existing YouTube, WhatsApp, Facebook, Instagram and LinkedIn profile URLs remain controlled by the existing settings. Optional X, TikTok and GitHub URLs can be set in this manager. An empty URL hides that link. Display order and list visibility are configurable.
4. Default glyphs use the FA6 pack in the existing React Icons dependency. To override one, download a suitable asset from the platform's official brand resource, then upload a monochrome path-only SVG (with viewBox) or transparent PNG, max 64 KB. Complex SVGs (groups, strokes, embedded images, styles, scripts, etc.) are intentionally rejected; export them as a transparent PNG. PNGs must not have an opaque background because all artwork is rendered as an alpha mask. SVGs are reconstructed, not injected as raw HTML. Use the brand assets in compliance with their terms.
5. Save to apply to footer and Contact social links, and to the floating WhatsApp / direct Contact WhatsApp glyph. The saved preview is shown in the manager. Reset to library removes the custom asset. Saving changes revalidates the layout; reload the public page. Existing contact functionality is independent of the link-list visibility toggle.
6. No manual Firestore rules change is needed. The server-only `socialBrandIcons` collection is created on the first save, and existing deny-all client rules remain in place. No data migration, new dependency or new environment variable. If Firebase is unavailable, the public pages fall back to default icons.
7. GitHub Dependabot configuration checks React Icons weekly and proposes version updates. Review/test and merge PRs before deploying. This does not automatically detect brand redesigns or fetch official assets, and does not auto-merge. If the actual repository already contains a Dependabot config, merge this entry into it instead of overwriting other settings. Include `.github/dependabot.yml` when uploading the patch.

## Header

The glass surface uses 23% white tint (previously 42%), 36% after scrolling (previously 64%), 26px backdrop blur and 185% saturation. Less tint and a moderately reduced blur let underlying content show through more clearly. The mobile menu retains a more readable 76% tint. Desktop nav labels are 15px at 1280–1439px, 16px on wider displays; mobile menu labels are 17px. Logo, golden Book Free Call CTA, hamburger behavior, hero gradients and footer layout are unchanged. Browsers without backdrop-filter receive the existing solid fallback.

## Verification

- New social-icon test: PASS in mock icon-library mode; includes unsafe SVG rejection, upload limits, URL validation, saved override priority, ordering, authorization, reset and caching calls.
- Contact, footer hierarchy, header dashboard, and UI integration regression tests: PASS.
- 364 source files and 64 page contracts: PASS syntax/import/export checks.
- Chromium representative header fixture: 54 assertions, nine widths 320–1920px, PASS; this is not actual Next.js rendering.
- `npm ci --offline --ignore-scripts --no-audit --no-fund` blocked on uncached zwitch@2.0.4. Full dependency-backed typecheck, real React Icons exports, Next.js build and live Firebase save/read remain unverified.

Run `npm ci`, `node scripts/test-social-brand-icons.cjs`, and `npm run check:release` in a connected environment before production. Confirm on staging: upload a small valid icon, reload footer/Contact, reset, check header over both bright and dark content, verify mobile menu and book call. This release intentionally keeps the golden circles/shape fixed; no remote icon scraping, arbitrary SVG or drag-and-drop controls.
