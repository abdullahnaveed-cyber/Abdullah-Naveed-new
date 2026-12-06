# Release 14.0 — Universal Icon Studio (core integration)

Base: repository commit `367ba59cbc91d7dbbb626f26e443c5b83c1e897c`.

## Install
Extract ZIP, merge `app/`, `components/`, `lib/`, `scripts/` into repository root, replacing same-name files. Keep other files. Commit to GitHub and test Vercel preview before promoting to production. No npm install changes, new env variables or manual migration. Do not overwrite the existing generated `lib/solar-manifest.json`, `public/solar-icons/`, or `lib/smart-icons.ts`; this ZIP deliberately does not contain them. Existing prebuild generator downloads and validates pinned Solar upstream source; missing artwork falls back to bundled Font Awesome. The reviewed commit bundles only 14 offline Solar assets, so online generation is important for broad Solar coverage.

## Usage
Admin > Site settings > Icon Studio (`/admin/settings/icons`). Choose Public website or Admin dashboard. Global style defaults remain Bold Duotone and Line Duotone respectively. Set default color, hover color, size (12–48px), and lift/scale motion or leave blank to retain original component styling. Select a semantic icon and either All pages or one page group, choose replacement/style, appearance and save. Page rules override individual fields of all-page rules, which override global settings. Restore inherited appearance removes the selected rule only. Reset global appearance does not remove individual/page rules. Dynamic detail routes share their parent page group; custom pages share Dynamic pages. Social logos and rating stars keep protected artwork, while color, hover, size and motion are configurable. Brand logo uploads, link order, and visibility continue under the existing Social brand icons screen linked from Icon Studio. Record-specific custom artwork stays stored; a valid explicit semantic Solar replacement takes visual precedence, otherwise uploaded artwork remains with inherited appearance. Existing menu/card CSS remains in place; explicit hover colors may interact with existing higher-specificity CSS rules. Do not force a large global size on tiny UI controls without testing.

## Scope and verification
97 semantic keys (includes 8 social brands, 2 rating states). The existing standard glyph renderer is now page-aware. RichDescription toolbar and ContentOrder controls use registered icons. Existing public/admin provider, data storage and authentication are reused. Page-group overrides do not provide arbitrary DOM section/per-instance editing. A whole-repo source scan could not be completed through the connector call limit; decorative illustrations, native browser controls, textual symbols, external widgets, charts, logos and any remaining raw SVG are not claimed to be fully controllable. The new audit command inventories direct icon imports, raw SVG and text glyphs for manual review. Social artwork and record-specific uploads still have separate upload screens; not a single fully merged upload UI. No live repository changes were made.

## Verification on your repository
```
npm ci
node scripts/test-universal-icon-studio.cjs
node scripts/test-icon-studio.cjs
node scripts/test-filled-icons.cjs
node scripts/test-social-brand-icons.cjs
node scripts/audit-icon-coverage.cjs --strict
npx tsc --noEmit
npm run build
```
Test manually: set a Consulting-only ArrowRight replacement and ensure About retains its original; change admin toolbar Bold and confirm public icons unchanged; update Instagram hover and color; verify 4/5 ratings; verify existing custom service images; check desktop/mobile navigation contrast, small controls, and actual uploaded SVG assets. Full production build and live Firebase/asset rendering were not performed in the working container. The three existing regression scripts have been updated to exercise the new adapter shape, but were not run against the full repository locally.
