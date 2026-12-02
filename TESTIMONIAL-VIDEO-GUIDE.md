# Responsive video testimonials — installation & verification

## Install
Merge this patch into the latest website project, including the preceding Search Engine Listings & Tags patch. Keep relative paths intact. No additional dependencies, Firebase collection or environment variables are needed. Test in a branch first:

```
node scripts/test-testimonial-video.cjs
node scripts/test-admin-dashboard.cjs
node scripts/test-admin-dates.cjs
node scripts/test-search-listings.cjs
npm run build
```

Commit and push only after the production build succeeds.

## Add or edit a testimonial
Admin > Content Management > Testimonials > Add testimonial (or open an existing record).
1. Enter the student's name, choose audience `student`, and optionally enter course/role and genuine written feedback. Written feedback is optional when a valid HTTPS video URL is provided. Get permission to publish the video and name.
2. In the **Video testimonial** card paste a public HTTPS direct video file URL (MP4 or WebM recommended; OGG/OGV/MOV depend on browser codecs), a YouTube watch/short/shorts link, or a Vimeo video URL. Other HTTPS links are opened externally and are not embedded. Embedding must be allowed by the provider. This patch does not upload/host video files, accept arbitrary iframe code, or store video binaries in Firestore. Avoid expiring or private URLs.
3. Choose **Video display size**: `Square (1:1)` (default, including existing records without the field) or `Adapt to video size`.
4. In Adapt mode, `Video orientation` may be Automatic, Landscape (16:9), Portrait (9:16), Square (1:1) or Classic (4:3). Automatic direct-file sizing reads native video metadata after the visitor activates the player. An optional manual ratio reserves the right shape before activation. YouTube Shorts default to portrait, other YouTube/Vimeo links default to landscape; select the actual orientation manually for those embeds if different. External iframe dimensions cannot be reliably inferred from browser video metadata.
5. Optionally upload a thumbnail, ideally 1:1, 1080 × 1080 source pixels. The existing image input compresses the cover for Firestore. The poster is contained, not cropped. Save or Save & add another.

## Frontend behavior
- Home and Training use the shared testimonial carousel. Client testimonials on Consulting and Work With Me use the same player. Existing audience filters, order, ratings, visibility, written-only cards, SEO tags and settings are unchanged. Hidden records remain hidden. A record can be video-only if name and HTTPS URL are present.
- Square mode maintains 1:1 player frames; native video is contained so differently shaped source videos may have letterboxing. Adapt mode uses natural or chosen ratio; player height is capped at 480px by limiting width proportionally. Overall card height can still vary with quote length. To keep video carousels compact, a tab containing inline playable videos uses one row; written-only tabs retain the prior two-row logic. The external link remains available even when the inline player cannot load.
- No video player or provider iframe loads before activation; autoplay is requested only after a deliberate click and may be blocked by the browser. Close player unloads it. YouTube privacy-enhanced embeds and Vimeo DNT are used, but loading a third-party player still shares data with its provider. Verify the site's consent/privacy policy for media providers before rollout. Add captions to source videos where possible.

## Validation and rollback
Mock tests cover URL parsing, shape calculation, default square, visibility, new/edited records, save-and-add-another, tags, authentication and public reader; regression tests cover dashboard, dates and SEO. Isolated Chromium fixtures with locally generated WebM videos verified native metadata ratios and object-fit at 320/390/640/768/1024/1440px, not the deployed React application. Full Next.js build, real Firestore, external provider embeds and real student video playback have not been verified here. Verify those in staging and confirm that old text-only testimonials still appear. Revert the patch commit if needed; the optional added record fields are backward compatible for text-bearing records. Video-only records may be hidden by the previous reader after rollback. No database migrations or destructive writes are performed.
