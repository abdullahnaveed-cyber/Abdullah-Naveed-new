# Testimonial photo privacy

Apply after Testimonial-Optional-Photo-and-Admin-Editing.zip, on a branch based on the current deployed source. Back up the six affected files first. Do not replace unrelated files, package.json or package-lock.json.

After selecting a picture, a visitor can check “Keep my profile picture private”. The picture remains in the authenticated submission inbox only; approval never copies it into the public record. Review edits cannot override the choice. The ordinary editor rejects adding a portrait to a linked submission if the original has selected privacy or is unavailable. Existing submissions without a privacy flag preserve the previous publication-consent behaviour. The public testimonial still shows the agreed name, text and rating. No anonymity is implied. Administrators should not manually copy private images into other records or use them elsewhere. Private photos remain in the moderation inbox until a retention/deletion policy is implemented. The checked option is not a request to delete the private original.

## Verify on Codespaces

Run from the correct repo, with dependencies installed and a clean lockfile:

```sh
node scripts/test-testimonial-submissions.cjs && node scripts/test-admin-dashboard.cjs && node scripts/test-testimonial-video.cjs && node scripts/check-app-contracts.cjs && npx tsc --noEmit && npm run build
```

Test in staging using a non-sensitive image: submit without a picture; submit with a picture and privacy selected; submit with a picture and privacy unchecked. Verify pending requests are inaccessible to unauthenticated users; approve each; check public pages and their HTML for absence of the private image; try adding an image to the private testimonial via the existing editor (must be rejected); confirm editable feedback and ratings still work as intended. Check Firebase rules are deployed and deny browser access to private collections. Review the existing privacy-policy text to describe testimonial collection, photo choices, retention and withdrawal requests; this patch does not overwrite your saved legal text.

No new dependencies, environment variables or collections. Existing records are not modified by installation. Do not roll back just the validator while accepting new submissions: that would ignore the new privacy preference. If rollback is needed, disable public submission and moderation first, then restore compatible files, retaining and respecting all private photo flags.

## Verification performed

Local source: 232 TS/TSX syntax/import-export and 35 page contract checks; mock submission, approval, edit, negative rating, picture privacy and ordinary content editor tests; mock video and data-only regressions. Not a complete Next build; local dependencies absent. Live GitHub, production Firebase permissions, and real upload/browser tests not verified.
