# Filled interface icons — installation

This patch is based on the available Homepage, Smart Icons, About, Consulting, Training (without syllabus/batches), Activities, Work With Me, Blog and Contact redesign archives, with the final footer layout (phone below email; Follow Me below newsletter). It includes only modified/new files, not a full project. Back up and compare any local or GitHub-only manual edits before replacing files.

## Changes
- Central solid SVG family in `components/icons/FilledIcons.tsx` using the already-declared `react-icons/fa` package (Font Awesome Free 5, not Flaticon assets). All app/component Lucide imports have been migrated to it, including admin/navigation/action glyphs.
- All 34 Smart Icon keys retain the same automatic matching and saved manual identifiers. Custom artwork is preserved and tinted as before. If a custom uploaded icon is an outline image, switch that item to Automatic or choose a filled library icon. Images, company logos and actual certificates are not altered.
- Contact social icons inherit the site brand colour; footer social icons follow its existing configurable accent. Light tinted normal backgrounds and white hover/focus icons are used. WhatsApp uses its recognizable brand glyph. Footer columns and links stay in the existing arrangement. A small icon-credits link is included in the existing copyright line; the credits file provides Font Awesome attribution.
- Empty rating stars remain unfilled to avoid misrepresenting actual ratings. Decorative illustrations/hero art are not converted into interface icons.
- No package.json change, Firestore migration, API key, or new dependency.

## Deploy
1. Merge the ZIP contents into the existing repository root (the folder containing package.json).
2. Run `npm install` if dependencies are not installed.
3. Run `node scripts/test-filled-icons.cjs` to check actual installed icon exports and mapping; then `npm run build`.
4. Review `git diff` and `git status`, commit the intended files and push to your deployment branch. Do not force push.

## Verification and limitations
182 TS/TSX files transpile without syntax errors. Mock checks cover all 34 Smart Icon keys, custom uploads, rating states and social colours. Consulting, Training, Work With Me, Blog and Contact isolated mock tests pass. All 71 glyph names in the shared family match glyphs/aliases in the locally available Font Awesome data; this is not a test of the installed `react-icons` package. The two older About and Home Polish fixtures are out of date with the earlier Smart Icon and affiliation/portfolio changes respectively; their tests did not pass. Their icon import stubs have been updated for the new family, but unrelated stale assertions/stubs are not corrected by this patch. Registry DNS is unavailable here, so actual React Icons SVG rendering, full Next.js production build and live Firebase deployment are not verified. The actual latest GitHub checkout was not available.
