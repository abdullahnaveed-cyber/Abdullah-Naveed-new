# Contact page — premium redesign

## Install
Merge the files in this ZIP into the existing repository. Keep the prior site updates. No additional packages or Firebase rules are needed. The existing contact API and ContactForm are unchanged.

Run `npm run build` in your installed project before pushing the changes.

## Set up Google Maps
1. Open Google Maps on a computer and find the intended **public office/business** location.
2. Choose **Share > Embed a map > Copy HTML**.
3. Go to **Admin > Site settings > Contact and social** (`/admin/settings?tab=contact`).
4. In **Google Maps & office location**, paste the iframe code or its `src` URL into the Google Maps field (maximum 6,000 characters).
5. Enter the public office address (include city/country for an accurate directions link). Check that it identifies the same location as the embed. Save settings and revisit `/contact`.

The normal Share link or short `maps.app.goo.gl` link is not an embeddable URL. The standard Google Maps Share/Embed iframe does not require a new API key. An existing Google Maps Embed API v1 URL with its own key is supported as well; its existing Google Cloud configuration remains necessary.

The website renders only an HTTPS Google Maps embed URL, never the pasted HTML. The address is not populated from the resume. Directions open Google Maps with the entered address; no location permission is requested by this website. Map display depends on Google's iframe service and the selected pin. The map uses lazy loading, but loading it still contacts Google; ensure your privacy/cookie notice reflects third-party embeds if applicable.

### Fallbacks
- A valid admin map overrides `NEXT_PUBLIC_MAP_EMBED_URL`. If the field is blank, an existing valid environment map is used. To hide the map, clear the admin map and remove the legacy environment variable (if set). Clear the address too to hide the entire location section.
- With only an address configured, a directions link is shown without an embedded map.
- With no valid map or public address, the location section and its quick link are hidden.
- `NEXT_PUBLIC_CAL_URL` continues to control the booking calendar; without a valid HTTPS URL, the request-a-call link goes to the contact form.
- Email, phone, WhatsApp and social links use the existing admin settings. Blank fields are hidden.
- Existing enquiry URLs (consulting, enroll, training, syllabus, hiring, start-a-project, event-invitation) are supported; legacy syllabus enquiries still preselect Training but the removed Training page section is not restored.

## Checks
`node scripts/test-contact-redesign.cjs` uses the existing TypeScript/PostCSS development dependencies. It checks syntax/transpilation, imports, CSS parsing, settings, map allowlisting, form topic mapping and mock data rendering. No live database writes occur.

Isolated Chromium fixtures (mock data and approximate shared utility styles; external iframes replaced with blank frames) checked widths 320, 390, 640, 768, 1024 and 1440 px in both configured and empty states, with no horizontal overflow. Actual Next.js compilation, live Firebase save, email delivery, live calendar and Google map loading were not verified in this environment. Verify them after local build and deployment.

## Commit
```
npm run build
git add app/contact lib/contact-map.ts lib/settings.ts lib/settings-check.ts 'app/admin/(protected)/settings/page.tsx' scripts/test-contact-redesign.cjs CONTACT-REDESIGN-GUIDE.md
git commit -m "Redesign contact page and add admin Google Maps settings"
git push origin main
```
