# Smart Interface Icons

Apply this patch after the Homepage, Testimonials Carousel and About Editorial updates. Merge the listed paths into the project; do not delete other files. Back up current source first if you made independent edits. No new npm package, API key, Firebase collection or security rule is required: this uses the existing lucide-react package with rounded 1.65 stroke SVGs, not Flaticon downloads or assets.

## Admin
Open Content > Services, Courses, Problem cards, Education, Certifications, Achievements, Areas of expertise, Technical skills or Activities. The Smart icon panel supports:
- Automatic: keyword matching, title before secondary text. New entries work without any icon upload. Updates automatically when titles change. Unknown subjects use a context-specific fallback.
- Choose from library: search the 34 curated icon choices and select one.
- Custom upload: dark monochrome PNG/WebP/SVG (SVG is rasterized, not inserted as markup). Old white backgrounds are removed via luminance tinting. Existing uploaded icons are retained by default, and switching to automatic/manual does not delete the upload. Existing legacy service icons can still be used in Custom mode. Select Automatic if you do not want the old icon displayed. White or multicolor artwork is not suitable for the tint filter.

Click Save. No bulk database rewrite is performed. The homepage/training course cards share the same icon data. Actual cover images, credentials and logos are not recolored. Certifications use the smart icon only when no actual certificate image is present. Path selector, method and contact use automatic icons without individual picker controls. Header/footer navigation icons stay unchanged. Card layouts, tabs, forms and content remain in place.

## Verify after deployment
1. `npm install` (only if project dependencies are not already installed), `node scripts/test-smart-icons.cjs`, `npm run build`.
2. Add a new service titled AI Marketing and verify the icon appears on its public page. Change title to Shopify & E-Commerce and save; icon should update.
3. Select a manual icon; change title again and verify manual selection stays. Switch back to Automatic, then Custom, and verify a previously saved custom icon is restored.
4. Verify a black icon with white background, brand color changes, hover states on Services and Problems, and card layout at mobile widths. Check the same course icon on homepage and Training.
5. Verify About profile sections, Activities and contact. Existing cover photos/logos must stay unchanged.

## Verification in delivery environment
34 pure resolver assertions, strict standalone shared resolver type check, and project TS/TSX transpilation syntax checks. No full Next.js build, browser rendering, installed package integration or live Firebase tests; dependencies are not installed in delivery environment. The patch is based on the latest uploaded homepage archive plus available later patches, not live GitHub source.
