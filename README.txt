TESTIMONIALS — TWO-ROW MARQUEE

Copy the app and components directories into the repository root, merging existing directories. Replace only the included files. No dependency installation, database migration, temporary patch directory or build installer is needed. Commit the four source files and redeploy on Vercel. The README is optional.

Files:
- components/sections/Testimonials.tsx (replace)
- components/sections/testimonial-marquee.module.css (new)
- app/consulting/page.tsx (replace)
- app/work-with-me/page.tsx (replace)

Home and Training already use the shared component, so neither page needs replacing. Consulting and Work With Me are based on the inspected main-branch versions (blob SHAs 39d20165e062c5dae3c25898b9d302f45a9f7921 and cb64cd85ec4c676f85919774744fac1f28fe1302 respectively). If you edited those files since then, merge the testimonial changes instead of replacing unrelated edits. Consulting continues to require showConsulting=true. Work and Consulting now include all eligible testimonials rather than just the first three.

Each audience is separate. The upper row moves right, the lower row moves left. Two matching groups form each loop; repetitions are visual only. A single review uses a static card, and zero reviews render no showcase. Hover pauses both rows. Pause & read all replaces movement with an accessible static grid; reduced-motion settings start in the grid. Click a card to read the full review or watch its existing video in a dialog. No video autoplays in the moving rows. Existing saved ratings, photos, quotes, roles, page text, approval and audience rules are reused. Animation defaults to approximately 42–48 seconds for the minimum group and scales with card count. Homepage audience selection is by click rather than hover to avoid unintended switching.

Validation performed: TSX transpile syntax checks, CSS parsing, structural assertions. Full Next.js type check/build and live browser verification were not performed in this environment. After deploy test both audience tabs, hover pause, keyboard-accessible read-all grid, Escape to close, video playback, mobile view, reduced motion, and review visibility. Verify a one-review audience displays a static card.
