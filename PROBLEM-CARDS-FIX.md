# Problem cards: admin-to-frontend fix

Base: Abdullah-Naveed-Dynamic-CV-Updated.zip. Merge these files into your existing repository; do not replace the entire project. No dependency or Firebase rules changes are needed.

- `lib/content.ts`: reads the saved custom icon URL and records whether the cards came from Firestore or built-in fallback.
- `lib/problems.ts`: uses all saved Firestore cards in display order with their saved title, description, icon and audience. Visual Editor card text is fallback-only when the Firestore collection is empty or cannot be read.
- `lib/edit-sections.ts`: clarifies where to edit the live cards; heading, tab labels and button labels remain editable in Visual Editor.
- `components/admin/ItemForm.tsx`: keeps alpha transparency for newly uploaded custom icons and resizes them to at most 256px. Existing JPEG icons remain unchanged; re-upload original transparent PNGs if there is a white background.
- `scripts/test-problems.cjs`: mock Firestore regression test.

## Deploy and verify
1. Commit the four source files (and optional regression test) to the repository and redeploy.
2. Open `/admin/content/problems`, edit a card and save. Select the relevant audience and set Order.
3. Wait for the successful deployment, then refresh the public homepage. Admin saves already invalidate the site's layout cache; the homepage also uses 60-second revalidation.
4. Check both audience tabs. If only business cards exist, the students tab will have no cards until student cards are added or assigned. No automatic database changes are made.
5. If a custom icon has a white background, re-upload the transparent original and save. Icon colors remain original; the gold circle uses the website theme.
6. Run `node scripts/test-problems.cjs` and `npm run build` in your installed project.

Verification: regression tests with mock Firestore and TypeScript transpilation checks passed; live Firebase, browser and full production build were not run in this environment.
