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

## Required setup (one time)
1. Vercel env: `FIREBASE_STORAGE_BUCKET` = your Firebase Storage bucket
   (Firebase console → Storage, e.g. `your-project.firebasestorage.app`).
   Optional but recommended: `BOOKS_SESSION_SECRET` = a long random string.
2. Firebase console: enable Storage if not enabled. Deploy `storage.rules`
   and `firestore.rules` (both deny public access; server Admin SDK does
   everything). Existing Firestore rules already deny all — books included.
3. First book: Admin → Books & readers → Add book (title, description,
   free/paid, price, preview pages, preview text, Published) → Save →
   upload full PDF, preview PDF (ONLY free pages), and cover.
   Send the book PDF to Dash when ready if you want it prepared/checked.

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
