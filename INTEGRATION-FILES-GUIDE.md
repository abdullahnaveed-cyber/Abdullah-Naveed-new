# Integration Files — Installation and verification

This incremental patch is based on the latest available local appointment-recovery snapshot. It does not modify appointment, enrollment, package.json, package-lock.json, or Firebase rules. Apply after prior fixes and merge, rather than overwrite unrelated local changes. The live GitHub repository and production build were not available for verification.

## Apply in the correct Codespace

Extract into the project root. The ZIP has project-relative paths. If `next.config.mjs` or `app/admin/(protected)/integrations/page.tsx` has changed since the previous patch, merge the two restricted rewrite entries and Integration files links instead of replacing other edits. Do not use an older full-project ZIP. Do not replace the updated package-lock.json.

```bash
node scripts/test-integration-files.cjs
node scripts/check-app-contracts.cjs
npx tsc --noEmit
npm run build
```

Run with already installed dependencies. If a fresh checkout requires installation, use `npm ci` with the synchronized lock file. Commit only the six source files, test and this guide after a successful build. Do not commit `.env.local` or downloaded Google JSON.

## Public verification

Go to Admin > Integrations > Integration files. Also linked from Google Search Console and Booking Calendar Manage screens.

- Google Search Console: select the original `google…html` download (URL-prefix property). Filename must match the content `google-site-verification: google…html`. No arbitrary HTML is accepted.
- Bing Webmaster Tools: choose the original `BingSiteAuth.xml` download with the provider's simple `users/user` XML token. No arbitrary XML, DTD, script, or other public files are accepted.
- File size limit: 16 KB; UTF-8 only. No transformations are made to the served valid file.
- Click Open public URL to check the file on the actual production domain; return to the provider and click Verify. A stored file is not proof of ownership verification. If a static verification file already exists in public/, it takes precedence over the rewrite; remove or reconcile it deliberately in a code deployment. Vercel preview protection may prevent external crawlers accessing previews; verify on the public production domain.
- One active file per provider. Replacing a Google file with a different filename removes the prior URL, which can affect ownership verification. Removal requires confirmation. No redeployment is needed for subsequent uploads/removals after initial feature deployment.

## Private Google Calendar OAuth JSON

Create an OAuth client of type Web application in Google Cloud Console, not a desktop client and not a Firebase/service-account private key. Download the OAuth client JSON. A valid file contains a `web` object with a Google client ID and secret, and optionally redirect URIs. Uploaded JSON is parsed and normalized; only the client ID, secret and redirect URI list are encrypted and stored. Provider endpoint fields are ignored. The feature does not yet authorize a Google account, obtain tokens, create events, generate Meet links, check busy times, or replace Calendly. That is the next separate integration step; the OAuth callback must be registered exactly when implemented.

Before first private upload, generate a unique 32-byte encryption key in your own secure terminal:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Vercel > Project > Settings > Environment Variables: add `INTEGRATION_FILES_ENCRYPTION_KEY` with that generated value for Production (and other environments only if intended). Do not use NEXT_PUBLIC_ prefix. Redeploy to load the key. Keep an independent secure backup of the key; losing/changing it makes stored credentials unreadable. Do not paste the key or OAuth JSON in chats, commit them to GitHub, or log them. Use a separate test project and key for previews if needed. Do not reuse Firebase credentials or other API keys for encryption.

Upload OAuth JSON under Google Calendar OAuth credentials in the Integration files screen. Maximum 64 KB, UTF-8. Status is encrypted credentials stored, locked, or not uploaded; this is NOT a verified Google Calendar connection. No public URL, download or preview is provided. Replacing credentials overwrites the prior encrypted record. Removing the stored file does not revoke any Google-side authorization. Rotate/revoke compromised OAuth secrets in Google Cloud Console.

## Storage and security

- Existing deny-all client Firestore rules must remain deployed. Server Firebase Admin access bypasses client rules. New collections auto-create: `integrationVerificationFiles` (provider doc IDs google/bing) and `integrationPrivateCredentials` (googleCalendarOAuth). Public route only reads the former, checks filename/content again, uses no-store, nosniff and a restrictive CSP. All writes and private metadata UI require verified admin access. No secret is passed in rendered props or provider logs.
- AES-256-GCM with random IV and authenticated data; key exists only in server environment. Firestore stores version, IV, auth tag, ciphertext, updated timestamp. Application server and authorized infrastructure operators still have access to the secret when decrypted; protect admin and cloud credentials.
- The status check decrypts server-side to detect a wrong key or damaged ciphertext, returns only status and updated timestamp. No connection test is performed.
- No new npm dependencies; initial Vercel deployment and Firebase access required. This patch deliberately excludes arbitrary TXT/HTML uploads, service-account credentials, full OAuth flow, upload history beyond last update and a server-side remote URL checker. Open public URL is a manual accessibility test.

## Verification and rollback

Mock Firestore tests exercise auth, valid/invalid file content, root rewrite configuration shape, exact content preservation, 404/503, replacement and deletion, AES-GCM encryption, tamper and wrong-key detection. Local TS syntax/import and page contract checks passed. Actual Next.js build, rewrite matching in deployed Next, real Firebase and Google/Bing verification not tested here. After deployment, check an ordinary page, 404 page, valid public verification URL, unknown filename (404), direct JSON URL (404), and admin auth. Inspect Firestore without sharing credentials; private record must contain ciphertext only. Verify with both providers manually. If rollback is needed, revert the code commit (existing Firestore records remain unless removed explicitly); do not restore stale package lock or appointment files. Restore the previous verification route/file if required by ownership verification.

Official references:
- https://support.google.com/webmasters/answer/9008080
- https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b
- https://developers.google.com/identity/protocols/oauth2/web-server
