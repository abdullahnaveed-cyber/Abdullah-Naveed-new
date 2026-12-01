# Dynamic CV Manager — installation and QA

Base: Certifications & Activities updated project. This is a source-code update, not a live Firebase migration. It does not upload or overwrite records from the supplied resume PDF. The design is based on that document: A4, black/gold, Poppins, portrait, contact block, professional statement, grey left column, work experience and technical skills at right. The PDF flows onto more pages if content increases; it is not a pixel-perfect copy. The original section bars' icons are represented by simplified vector accents.

## Install

1. Back up your repository. Merge the changed-files ZIP into the project root. If you manually edited About, AdminShell, package.json or next.config.mjs after the previous update, merge those changes rather than replacing blindly. No footer or FAQ file is changed by this patch.
2. From the repository root run:

   ```sh
   npm install
   node scripts/test-cv.cjs
   node scripts/test-cv.cjs --real
   npm run build
   ```

   The package.json adds `pdfkit`, `@fontsource/poppins`, and `@types/pdfkit`. The old package-lock.json has not been regenerated because the npm registry was unavailable in the development environment. **Commit the new package-lock.json created by npm install before deploying. Do not run npm ci with the stale lockfile.** The real smoke test writes `cv-smoke-test.pdf` with synthetic data; inspect it and do not commit that sample PDF.
3. Deploy on Vercel. The PDF route uses the Node.js runtime and includes Poppins WOFF font assets through Next.js output file tracing. No new environment variables are needed; keep your existing Firebase Admin credentials. No client Firestore rules changes are required.
4. Open Admin > CV Manager. Save your profile and select sections. Use the admin preview first, then open `/cv` or click the About page's CV button. `/api/cv` downloads the PDF. `/api/cv?inline=1` opens an inline preview. `/api/cv?preview=1` requires a valid admin session and works even when public download is disabled.

## Data and visibility

- Shared name, email, phone, LinkedIn: Site settings; title, statement and address: `profile/main`, editable in CV Manager. Name and contact are read from the website settings on every generation. The full address is excluded by default; only enable if you intend to publish it.
- Professional experience, education, certifications, expertise, achievements, projects, skills, and selected published activities use their existing collections. Existing items can be excluded through **Exclude from CV only**. Hidden certifications and draft activities never appear. Activities must explicitly be marked **Include this published activity in CV**. Project cards use the existing Selected work collection.
- The CV portrait uses the uploaded CV-specific photo first, then site story/hero images when they are JPEG/PNG data URLs. Remote images and WebP are intentionally not fetched by the PDF server (to avoid unsafe remote requests); upload a portrait in CV Manager if it does not appear. The manager's image compressor exports JPEG.
- All settings are saved in `cvSettings/main` and shared professional profile fields are merged into `profile/main` only when the admin saves the form. Existing collection records are not modified during installation. Legacy CV link remains accessible in the admin.
- The current implementation supports one custom CV design. If public download is disabled, the About button is hidden and public page/API are blocked; previously downloaded copies cannot be recalled. CV and PDF endpoints are noindex and no-store. This does not make a public CV private while enabled.

## Acceptance tests after deploy

- Preview and download a real PDF; verify Poppins loads, portrait, sections, colours, page breaks, and readable searchable text. Check both desktop and mobile download.
- Edit one experience and confirm it appears on the next download without redeploy. Hide a certification, exclude a project, and add a published selected activity. Confirm only allowed records appear.
- Toggle full address off/on. Turn public download off and test unauthenticated `/cv` and `/api/cv`; authorized admin preview should still work.
- Add long descriptions and enough certificates to span multiple pages. Verify every entry is present, text is legible, and no overlap.

## Development checks

TypeScript/TSX transpilation and local import checks passed. Mock tests covered privacy, selection, draft/hidden exclusion, and long-content pagination. Actual PDFKit rendering, real font files, type checking against installed dependencies, Next.js production build, browser and live Firebase integration were not run because the npm registry was inaccessible. The included smoke test is intended to verify actual rendering after installing dependencies. If anything fails during deployment, send the complete first error from the Vercel log.
