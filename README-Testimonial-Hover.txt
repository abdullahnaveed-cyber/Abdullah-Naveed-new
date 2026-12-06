TESTIMONIAL HOVER CONTROL — targeted patch
For Abdullah-Naveed-new, after the Dual Row Marquee patch.

Merge app/, components/ and lib/ into your repository root (where package.json is).
Replace the three existing files and add the three new files. No installer, extra packages or migration.
Existing files being replaced:
  app/admin/(protected)/content/[collection]/page.tsx
  components/sections/Testimonials.tsx
  components/sections/testimonial-marquee.module.css
New files:
  components/sections/TestimonialsClient.tsx
  components/admin/TestimonialMotionSettings.tsx
  lib/testimonial-motion.ts
If other edits have been made since the reviewed revision, merge rather than overwrite.

After deploy, visit /admin/content/testimonials and find Testimonial animation.
Default is OFF. Switch ON and click Save animation settings; the setting is persisted in Firestore settings/testimonialMotion.
ON pauses both rows while hovering an actual testimonial card, not the surrounding gap.
OFF leaves animation running when hovering. Dialogs still pause the animation. Touch devices have no mouse hover.
The ordinary visible pause/read-all button is removed. A keyboard-focus-only pause control is retained for accessibility; reduced-motion users still see a static list.
All four existing public server pages use the same wrapper, so no edits to public page files are needed.
Existing rating, video, visibility and audience behavior unchanged.

Manual acceptance tests: verify OFF then ON on Homepage (both audiences), Training, Consulting and Work With Me. Check movement resumes after leaving a card; gap hover does not pause; video popup pauses; keyboard-only control becomes visible on focus and works; reduced-motion static view; refresh admin page to verify saved switch. Full production build and Firestore integration must be verified after upload.
