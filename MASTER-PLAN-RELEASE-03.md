# Master Plan — Release 03: Individual Service Pages & SEO

## Scope and prerequisites
Apply only after Release 02 and earlier data-only, testimonial privacy, private FAQ and integration patches. This is a changed-files patch reconstructed from supplied source archives, not a checkout of the live GitHub commit. Back up the current branch and review the diff before merging. No dependencies, lockfile, credentials, security rules, or new database collections are required. No sample data is inserted and existing saved records are not migrated or deleted.

## Admin usage
1. Open Admin → Services → edit an existing service or add a new one. The existing title, description, icon and Consulting/Work With Me checkboxes continue to control cards. For legacy records with only `description`, the form shows that text; saving uses the admin's `text` field as the current description.
2. Fill in the optional overview, intended audience, deliverables (one per line), process and cover with alternative text. Empty optional sections are omitted. No fabricated content is inserted.
3. Optionally choose a lowercase hyphen-separated URL handle, e.g. `brand-strategy` (example only). URLs are `/services/<handle>~<record-id>` or `/services/<record-id>` with no handle. The stable document ID avoids collisions without an extra lookup collection. Any valid alternate handle with the same record ID redirects to the current canonical URL; this is a service-only alias mechanism, not a global redirect manager. Next.js permanentRedirect is used (normally HTTP 308 before streaming). Actual HTTP response must be checked on staging.
4. Enter SEO title and meta description independently in Search engine listing, plus optional admin tags. Body headings, summary and Service JSON-LD use the actual saved service, not SEO overrides. Tags are not public keywords.
5. Tick **Publish standalone service page** when ready. Existing services remain cards unless you enable this explicitly. A published detail page is independent of the Consulting / Work With Me card flags. To remove it from public access, untick Publish standalone service page. Noindex only prevents intended indexing; it is not a private-access mechanism. Unticking publish makes the detail route return notFound, without automatically removing previously enabled cards.
6. Tick **Keep standalone page out of search results (noindex)** if needed. Published, indexable canonical service paths are included in the sitemap; alternate handles, drafts and noindex details are excluded. Sitemap revalidation may take up to its existing one-hour interval. Existing global noindex behavior is retained.
7. Open Admin → Search Engine Listings → SEO Health Audit. Service section checks saved titles, descriptions, duplicate effective values, empty expanded content and cover alt text. It does not measure search rankings, crawl the live website, or provide a Google score.
8. Service detail pages link to the existing consulting/project enquiry and booking flow. Related services are based on shared visibility flags, not AI-generated recommendations. Generic new template labels are English; service-specific copy is editable through record fields. New template label controls in the Visual Editor are deferred.

## Verify before deployment
From the correct Codespaces project with its synchronized lockfile:

```bash
npm ci && node scripts/check-release.cjs
```

If dependencies are already installed, `node scripts/check-release.cjs` is sufficient. It includes regression scripts, actual TypeScript checking and Next production build. Do not push if any check fails. Review `git diff --stat` and `git diff` before committing. Never commit `.env.local` or credentials.

Staging checks: create a real draft service and verify the detail URL is unavailable; publish it and confirm the canonical URL, service text, SEO source, mobile layout, CTA, card links, noindex, and sitemap. Change the handle and inspect the old URL response, e.g. `curl -I 'https://your-domain/services/old-handle~RECORD_ID'`. Test with a saved service record and delete the test record only if you created it. Check that existing FAQs, testimonials, appointments and enrollment still work. Check Firebase permissions and actual production build separately.

## Verification completed in local environment
237 TS/TSX syntax/local import-export checks and 37 isolated Next-style page contracts. Mock service-page reader/render/metadata/redirect/noindex checks, admin save and Save & Add Another, sitemap checks, SEO listings, data-only, appointment, enrollment, private FAQ, FAQ bulk import, testimonial submissions, and security quota tests passed. The legacy consulting and work-page scripts are stale (mock loader does not support the already-existing TestimonialVideo component) and did not run successfully. They are not part of the release gate. Full dependency-aware TypeScript check, production build, real browser layout, actual HTTP redirects and live Firebase are not verified in this environment; dependencies are unavailable. The release gate refuses to claim success without installed dependencies.

## Rollback
Revert this release commit, not earlier security/privacy changes. No automatic database changes occur at deployment. Newly saved optional service fields can safely remain in records when older code is restored; any published URLs should be reviewed if rolling back. Site-wide 301 Redirect Manager, global clean custom handles, indexing controls for other record types, service-specific FAQ selection, complete GEO/AIO/AEO, local SEO, and live technical crawl remain future work.
