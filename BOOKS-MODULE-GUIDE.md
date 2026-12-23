# Books module guide

## What was added
- Public: `/books` (list), `/books/[id]` (free preview + get access),
  `/books/login` (reader login only, NO self-registration),
  `/books/my` (customer library, multiple books), `/books/read/[id]`
  (protected reader, watermark: © Abdullah Naveed + licensed reader name,
  no download/print UI, right-click + save/print shortcuts blocked).
- Admin: `/admin/books` — add/edit books, upload PDF / preview PDF / cover,
  free/paid + price, preview pages count + preview text, publish toggle;
  create readers (you set login ID + password and share it yourself),
  assign/revoke multiple books per customer, reset password, disable login;
  payment requests approve (creates reader + assigns book) / reject.
- Payments shown to customers: Sadapay 0335-3826046, Nayapay 0335-3826046,
  JazzCash 0335-3826046 (copy buttons). Customer submits transaction ID;
  you verify and approve in admin.
- Card payments: structure ready, disabled until merchant keys exist.
  To activate, open a Safepay (or PayFast) merchant account in Pakistan and
  set in Vercel: `SAFEPAY_PUBLIC_KEY`, `SAFEPAY_SECRET_KEY`, `SAFEPAY_ENV`.
  Until then the site honestly says card is coming soon and takes transfers.

## Testing without Supabase (test mode)
If Supabase env vars are not set, book/resource files automatically save in
Firestore as chunks (test mode, max 10 MB per file) so upload, free preview
and the reader can be tested on the deployed site with no extra setup.
Admin shows a "Test mode" banner. For real/large books, do the Supabase
setup below; new uploads then go to Supabase and old test-mode files keep
working.

## Required setup (one time) — FREE, no Firebase Blaze upgrade
Book PDFs/covers are stored in **Supabase Storage (free tier)**. You do NOT
need to upgrade Firebase to the Blaze billing plan. Firestore (books,
readers, assignments, payment data) stays on the existing free Spark plan.

1. Go to supabase.com → create a free account → **New project** (free plan,
   no card needed). Pick any name/region and a database password (you will
   not need that password for this website).
2. In the Supabase project: **Storage → New bucket** → name it exactly
   `books` → keep it **Private** (Public bucket OFF) → Create.
3. **Project Settings → API**: copy **Project URL** and the
   **service_role** secret key.
4. In Vercel → your project → Settings → Environment Variables (Production),
   add:
   - `SUPABASE_URL` = the Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = the service_role key
     (secret — paste it only into Vercel, never send it in chat/WhatsApp)
   - Optional: `SUPABASE_BOOKS_BUCKET` if you named the bucket differently
     (default `books`), and `BOOKS_SESSION_SECRET` = a long random string.
5. Redeploy the website on Vercel so the new env vars take effect.
6. Firestore: keep `firestore.rules` deployed (deny public access; the
   server does everything). `storage.rules` / `FIREBASE_STORAGE_BUCKET`
   are NOT needed anymore — they are only an optional fallback if you ever
   move to Firebase Blaze yourself.
7. First book: Admin → Books & readers → Add book (title, description,
   free/paid, price, preview pages, preview text, Published) → Save →
   upload full PDF, preview PDF (ONLY free pages), and cover.
   Send the book PDF to Dash when ready if you want it prepared/checked.

Free-tier note: Supabase free plan has storage and bandwidth limits that
change over time — check supabase.com/pricing for current numbers. For a
handful of book PDFs it is normally plenty; if the library grows large,
that is when a paid tier would be considered. Files are streamed through
the website server after login + assignment checks, so the private bucket
is never publicly readable and the service key never reaches the browser.

## How a sale works
Customer previews free pages → pays Sadapay/Nayapay/JazzCash → submits
payment request with transaction ID → you approve in admin and set the
reader login/password → you WhatsApp the login to the customer yourself →
customer signs in at /books/login and reads in /books/my. Free books use
the same request/assign flow so the copy is licensed to their name.

## Honest limits
No website can fully stop screenshots/screen recording. Protection here:
private files (no public URL), login + per-customer assignment, no
download/print controls, and a visible watermark naming the licensed
reader on every view, so any leaked copy identifies its source.
