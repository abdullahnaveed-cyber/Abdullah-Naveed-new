# Abdullah Naveed – Website

Next.js 15 + Firebase (Auth + Firestore) + Vercel.

## Admin dashboard

| What | Where |
|---|---|
| Login page | `/admin/login` |
| Dashboard | `/admin` (redirects to login if you are not signed in) |
| Leads inbox | `/admin/leads` |
| Content (Blog, Courses, Testimonials, Batches, Work) | `/admin/content/<posts|courses|testimonials|batches|work>` |

Local: http://localhost:3000/admin/login  
Live: https://YOUR-DOMAIN/admin/login

Sign in with the email + password of a user you created in Firebase Authentication.
That email must also be listed in `ADMIN_EMAILS`.

## One-time setup

1. **Firebase project** → Build → **Authentication** → Get started → enable **Email/Password**.
2. Authentication → **Users** → **Add user** (your email + a strong password).
3. Build → **Firestore Database** → Create database (production mode).
   Firestore → Rules → paste the contents of `firestore.rules` → Publish.
4. Project settings → General → add a **Web app** → copy `apiKey`, `authDomain`, `projectId`, `appId`.
5. Project settings → **Service accounts** → Generate new private key → copy
   `project_id`, `client_email`, `private_key`.
6. Copy `.env.example` to `.env.local` and fill every value
   (on Vercel: Project → Settings → Environment Variables, then redeploy).
7. Authentication → Settings → **Authorized domains** → add your live domain (and `localhost` is there by default).
8. (Optional) Resend: set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` to get an email for every lead.

```bash
npm install
npm run dev
```

## How the backend works

- `POST /api/contact` – validates (zod), honeypot + rate limit, saves to Firestore `leads`, optionally emails via Resend.
- `POST /api/admin/session` – exchanges a fresh Firebase ID token for an httpOnly session cookie (admins only, 5 days).
- All admin pages and server actions re-check the session with `requireAdmin()`.
- Public pages read Firestore collections first; if a collection is empty they fall back to the files in `/data` and `/content/blog`.
