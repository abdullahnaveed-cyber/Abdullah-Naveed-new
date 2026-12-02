# Training page redesign

## Install
Merge the three source files into your existing project (paths preserved). This patch assumes the previous Smart Interface Icons, Activities, Course Cards and Testimonials Carousel updates are installed. It does not replace the shared course cards, enquiry form, testimonial carousel, settings or content readers. No new dependencies or environment variables.

- `app/training/page.tsx` — redesigned public route
- `app/training/training.module.css` — scoped responsive styling
- `components/training/TrainingCatalogue.tsx` — client-side course search and admission filter
- `scripts/test-training.cjs` — isolated mock rendering tests

## Admin controls
- Visual editor / Training page: title and intro (`trainingTitle`, `trainingIntro`); existing edit hook retained.
- Content / Courses: existing fields, images, admissionOpen, duration, and Smart Icon settings. All courses remain available by default; the admission filter is optional. The hero shows up to three open courses, otherwise up to three listed courses. The counts use actual course data returned by the existing reader, including the reader's static fallback when Firebase is unavailable.
- Batch information and syllabus request sections, hero links and navigation entries have been removed from the public Training page. Existing admin records and individual course pages are unchanged.
- Content / Problem cards: student records only, existing visual-editor fallback rules retained.
- Content / Testimonials: student feedback only; valid ratings and visibility follow the existing reader and carousel.
- Content / Events & Activities: up to three published records in Workshops, Guest Sessions, Alumni Meetups, Academic Activities or Corporate Training. Other activity categories stay on the Activities archive. Does not require Show on homepage.
- Training FAQs: existing training selection, SEO-only FAQ imports excluded as before. Empty optional sections and their navigation links are omitted.
- Existing links, CTA tracking IDs, course enquiry popup and lead form remain unchanged.
- New editorial labels and three learning-journey steps are static copy; the title, intro, course, FAQ, testimonial and activity data remain admin-managed. Global page width/side-padding and section-scale controls are retained through the existing utility class hooks.

## Verify
From project root after installing existing dependencies:

```sh
node scripts/test-training.cjs
npm run build
```

Mock tests exercise the server route and catalogue state, with stubbed readers, icons and leaf components. A separate isolated Chromium fixture was checked at 320, 390, 640, 768, 1024 and 1440 pixels for horizontal overflow and FAQ expansion. These are not a real Next.js build, live Firebase test, or end-to-end enquiry test. After deployment check actual fonts, theme, navigation, search/filter interactions, course details, enquiry submission, and testimonial carousel on real devices. Individual course detail pages are unchanged by this patch.
