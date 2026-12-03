# Private FAQ preview

Merge this patch after the Data Entry Only Cleanup and FAQ Bulk Import updates. No dependency or database changes are required.

- Sign in as an authorized admin, open Admin > FAQs (or SEO FAQs), and click Preview FAQ page. The original website design opens at `/faq` in a new tab.
- The page requires a verified, non-revoked admin session. Anonymous and unauthorized requests get the not-found response before the FAQ data reader is called. The route is dynamically rendered and noindex/nofollow. The FAQ page is removed from the public sitemap and the homepage's full-page link is removed.
- The existing FAQ entries, import feature, SEO settings and selected public FAQ sections are retained. Imported SEO FAQs are private; do not expect indexing or ranking benefits. Regular FAQs explicitly selected for Home, Consulting or Training remain public on those pages.
- Previously indexed or copied content may persist externally; removal from search results is not instantaneous. Request removal in the search provider's console if needed.

## Verify before deploying

```sh
node scripts/test-private-faq.cjs && node scripts/test-faq-import.cjs && node scripts/test-seo-health.cjs && npx tsc --noEmit && npm run build
```

After deploy, open `/faq` logged in and in an incognito window. Confirm admin sees saved FAQs, anonymous access does not reveal content, and `/sitemap.xml` has no `/faq` entry. Verify an expired/revoked session cannot view it. Check the public homepage, consulting and training FAQ selections and existing import. Do not share the admin session cookie. The local tests use mocked auth and content; full Next build and live access are not verified here.
