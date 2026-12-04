# Release 08.5 — Shared gradient and footer delivery fix

Apply the cumulative patch to the repository root (Release 08.0–08.4). If the repository is older, use the full source archive instead. Preserve existing environment variables and Firebase data. No new dependencies or migrations.

- Seven public landing-page right-side panels share a charcoal #252525 background and a single upper-right radial gradient using the configured brand RGB at 26% opacity. Legacy overlays are suppressed. Featured images remain unchanged.
- Footer retains original logo, gold social circles, dark matching glyphs, compact four-column layout, contact CTA, newsletter and separate legal links. Pause/Resume button is absent from the component. A scoped fallback hides any old controls if an older markup variant is accidentally mixed with the new CSS. Marquee speed remains 11 seconds. Reduced motion and hover pause remain.
- Footer DOM has `data-footer-release="08.5"` for deployment verification.

## Deploy and verify

1. Extract patch into the existing repository root; preserve paths. Do not upload the ZIP itself or create an extra enclosing folder. In particular, check `components/layout/Footer.tsx`, `components/layout/FooterMarquee.tsx` and `app/ui-experience.css` in the GitHub commit.
2. Push to the branch configured as Vercel Production Branch. Confirm the new commit is marked Ready in production, rather than only a preview deployment. Check the domain points to that deployment. If Vercel serves an old build, redeploy the correct commit without the existing build cache.
3. Open the production website in a private window. Inspect the footer element in browser DevTools: it should contain `data-footer-release="08.5"`. Or run the read-only check below. A successful check confirms the actual HTML marker and absence of the old pause-control class; it does not prove visual rendering or external integrations.

```sh
node scripts/verify-footer-release.mjs https://itsabdullahnaveed.vercel.app
```

Testing: four targeted Node regression scripts (with global TypeScript available), 70 Chromium representative CSS fixture cases (7 pages × 5 widths × 2 stylesheet orders), and placeholder check passed. Full Next.js production build and authenticated/live browser verification not run in this environment. The earlier public retrieval still showed old markup; the exact deployment cause is unconfirmed.
