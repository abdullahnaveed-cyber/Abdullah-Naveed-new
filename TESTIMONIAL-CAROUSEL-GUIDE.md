# Testimonials carousel update

Merge the four source files into the corresponding paths in the project. This patch is based on the Homepage Polish + Testimonials Hover updates, and does not replace other homepage components. No new dependencies, environment variables or Firestore rules are required.

- Existing testimonial content, image, video, order, category and visibility are preserved.
- Admin > Content > Testimonials > Rating (optional): choose the actual reviewer rating (1–5). Existing unrated testimonials do not display stars. Save a record to persist its rating.
- Mobile uses a swipeable single row. From 640px, categories with four or more reviews use two rows. With fewer reviews, one row avoids fabricated or duplicated content. Controls appear only when the cards overflow. Manual scrolling and buttons are used rather than autoplay.
- Both audience controls preserve hover, focus and click behavior. Only populated categories appear.
- Source transpilation and mock reader/schema checks passed. Isolated Chromium layout fixtures using available Tailwind 4 CSS passed at 320, 390, 768, 1024 and 1440px; this is not a full React/Next.js or Tailwind 3 production integration test.
- Run npm run build in the actual project; verify tabs, swipe, arrows, page indicators and ratings on the deployment.
