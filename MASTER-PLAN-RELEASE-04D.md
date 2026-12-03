# Release 04D — Entity, Local Discovery & IndexNow

Apply only after Release 04C. Merge the supplied changed files into the deployed repository; do not replace the entire project. Review diffs first, especially About, Contact and Search & AI optimization. This patch was built from the available original ZIP and successive patches, not a live GitHub checkout. It does not migrate or overwrite existing content records.

## Features
- Admin → Website & Settings → Search & AI Optimization → Entity & IndexNow.
- Optional alternate public name, up to 20 official HTTPS profile links, up to 30 public service areas. Empty values render nothing. The About page displays the saved name/links and mirrors them in ProfilePage structured data. Contact displays public service areas as text; office map/address remains in existing site settings. No private CV data or professional sample content is used. Only enter public information you intend to publish; save clears fields that are deliberately left empty.
- Entity settings are saved in `settings/publicEntity`, authenticated server-side. They are public by design, but write access is admin only. Keep existing restrictive Firestore client rules.
- IndexNow is a manual admin notification tool for changed URLs already present in the generated sitemap. It does not submit arbitrary URLs, private routes, query strings, fragments, external hosts or active redirect sources. It validates the canonical URL, including trailing slash normalization for the domain root. Max 100 submitted lines, with duplicate removal and 60-second global transaction cooldown (`settings/indexNowSubmission`). No automatic notifications, deleted URL submissions, submission history or retry jobs in this release.

## IndexNow setup (optional)
1. Confirm `NEXT_PUBLIC_SITE_URL` in production Vercel settings is your actual canonical HTTPS origin (no path). Do not use a preview domain. Global noindex must be off.
2. In the repository root, generate a public ownership key and matching root file using Node:

   ```bash
   node -e "const fs=require('node:fs');const k=require('node:crypto').randomBytes(16).toString('hex');fs.mkdirSync('public',{recursive:true});fs.writeFileSync('public/'+k+'.txt',k);console.log('INDEXNOW_KEY='+k)"
   ```

3. Add the printed value (without `INDEXNOW_KEY=`) as `INDEXNOW_KEY` in Vercel Production environment variables. The key is intentionally public verification material; do not use a Firebase/API secret. Commit the generated `public/<key>.txt` file and redeploy. If already configured with an existing matching key, reuse it rather than generating another.
4. Open the key URL via the admin page. Check that it responds with HTTP 200 and exactly the key text, without authentication, redirection, or HTML. Configuration detection alone does not prove verification.
5. Open the XML sitemap. Enter changed canonical URLs or absolute paths one per line. Use only changed pages, not the entire sitemap on every edit. Submit once. 200 means accepted, 202 means received and awaiting validation, 403 means key validation failed, 422 means host/key format rejected, 429 means rate limited. Timeout means acceptance is unconfirmed. Search engines decide whether/when to crawl and index. Google indexing is not guaranteed or directly requested by IndexNow.

Official protocol: https://www.indexnow.org/documentation

## Build and deployment
```bash
node scripts/test-discovery.cjs
node scripts/check-release.cjs
```
If dependencies are missing, run `npm ci` first. Do not deploy on a failed build. No new package dependencies. After deployment test entity fields with your actual public data, confirm empty fields disappear, inspect About JSON-LD and Contact service area, test a genuine changed public URL, confirm private FAQ and redirect settings remain protected. Never send credentials to a support chat.

## Verification and rollback
Offline targeted discovery, crawler and redirect mocks passed. Full Next.js build and live Firebase/IndexNow requests were not run. Existing service-page regression suite could not load `lib/smart-icons.tsx` from the reconstructed snapshot; run the complete release gate on your deployed repository. This update does not claim ranking improvement. Restore changed files from Git if needed; saved entity settings and cooldown document may remain harmless. Remove INDEXNOW_KEY to disable submissions. Do not remove existing service, SEO or redirect records. Site-wide GEO editor, advanced schema graph UI and automatic IndexNow workflow remain outside this patch.
