# Certifications & Events / Activities update

## Install
Use the changed-files archive on your current GitHub main branch, merging any local custom edits in overlapping files. Keep your existing `.env`/Vercel variables, Firebase project, and lockfile. No new dependency or new environment variable is needed for these two modules. The full archive is based on the previously supplied Footer-Updated project plus the last Phone-Below-Email footer; manual edits made afterwards on GitHub are not available here. The older full archive already has read-excel-file in package.json but not in package-lock.json; if using the full archive run `npm install` to synchronize, then `npm run build` before deploying. Do not overwrite your working lockfile with the older one unless intentionally restoring the full project.

## Certifications
1. Admin > About page > Certifications. Existing records remain visible by default, including their old year/details fields.
2. Add/edit title, issuer, date/year, optional image (JPEG/PNG/WebP, compressed), issuer logo, credential ID and HTTPS verification URL. Only publish information suitable for public viewing. Lower order appears first.
3. Check Hide from public About and CV pages to hide the record. Save. View `/about#certifications`. CV retains the text layout; the About page has responsive cards and expandable image previews. No separate certifications page.

## Activities
1. Admin > Content > Activities > Add activity. Enter a unique permanent lowercase URL slug, title, category, date, organization, role, location, summary and full description. Optionally upload a featured photo, HTTPS video link and SEO title/description. Video is linked, not embedded.
2. Check Published to make the entry public. Check Show on homepage to include it among the latest three selected published activities. Save. Drafts never show on the public list, individual page, gallery or sitemap. No placeholder activities are seeded. The archive is visible with an empty state if nothing is published.
3. On the saved activity edit page, select up to 20 JPEG/PNG/WebP files and click Upload photos. Each is compressed and saved individually. Identical compressed photos are skipped by hash within that activity. Manage captions, order, replacement and deletion via Admin > Content > Activity gallery. The gallery list includes the activity slug. Remove associated gallery records before deleting the activity itself. Images are stored in the existing Firestore-based workflow, not Firebase Storage. Upload only photos with publication consent; bulk selection does not provide face redaction.
4. Public routes: `/activities`, `/activities/<slug>`. Category filter uses URL query parameters; category variations are noindex. Canonical metadata, breadcrumbs and sitemap entries are included for public detail pages. Search engine indexing is not guaranteed.
5. Homepage layout: Admin > Website > Home page layout. Drag Events & Activities where desired or hide it. If an existing custom order is already saved, new section initially appears at the end of that order.
6. Send an Invitation links to `/contact?topic=event-invitation` with Event Invitation preselected. Existing contact API stores the enquiry as a contact lead when Firestore is available and uses existing email alert configuration.
7. Header uses its mobile menu below the xl (1280px) breakpoint to avoid crowding the extra link. Activities also appears in footer quick links via shared navLinks. Existing footer contact/signup/social placement is untouched in the changed-files archive.

## Data
Existing `certifications` collection extended; new `activities` (slug document ID) and `activityPhotos` collections are created on first save by Firebase Admin. No Firestore security rule changes, manual migration or new composite index is required for these queries. Gallery is stored separately so each document remains below the Firestore size limit.

## Verification
- TypeScript transpile/syntax and local alias resolution: 156 source files, no errors.
- Strict existing placeholder scan: pass.
- 18 mock-data assertions: published-only sorting, latest featured selection, drafts, unsafe URLs/images, legacy certificate compatibility, hidden certificates, duplicate gallery upload and missing parent, admin auth invocation.
- Full dependency-based type checking, Next.js production build, browser layout and real Firebase writes are not verified: npm registry lookup failed in the working environment and live credentials were not used. Run `npm run build` and test on a Vercel preview before production. Test draft/public, duplicate slug, image upload, gallery edit/delete, mobile nav and invitation lead receipt.
