import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import Link from "next/link";
import { cardPaymentsConfigured, deleteBookFile, hashReaderPassword, listAccess, listBooksAdmin, listPaymentRequests, listReaders, priceLabel } from "@/lib/books";
import { booksStorageConfigured, booksStorageTestMode, BOOKS_STORAGE_SETUP_MESSAGE, BOOKS_STORAGE_TEST_MODE_MESSAGE } from "@/lib/books-storage";
import { AdminBookUpload, BookFileFields, BookSaveForm } from "@/components/books/BookClient";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { SearchListing } from "@/components/admin/SearchListing";
import { DescriptionField } from "@/components/admin/DescriptionField";
import { SITE_URL, site } from "@/data/site";

export const dynamic = "force-dynamic";
const input = "w-full rounded-lg border border-[#d8d8d8] px-3 py-2.5 text-sm";
const label = "grid gap-1 text-sm font-semibold";
// Admin button hierarchy (2026-12-22): match the rest of admin (components/admin/ui.tsx
// rounded-lg, min-h-10, text-sm) instead of public-site gold pills, which looked
// oversized and gave every action equal weight.
// Primary = gold filled, ~42px; secondary = neutral outline; row = compact; danger = red outline.
const btn = "inline-flex min-h-[42px] max-w-full items-center justify-center gap-2 rounded-lg bg-[#cc991d] px-[18px] py-2.5 text-sm font-semibold text-[#2b2103] transition hover:bg-[#7a5c0f] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005bd3]";
const btn2 = "inline-flex min-h-10 max-w-full items-center justify-center gap-2 rounded-lg border border-[#c9cccf] bg-white px-3.5 py-2 text-sm font-medium text-[#1a1d21] transition hover:bg-[#f6f6f7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005bd3]";
const btnSm = "inline-flex min-h-10 max-w-full items-center justify-center gap-1.5 rounded-lg bg-[#cc991d] px-3 py-1.5 text-[13px] font-semibold text-[#2b2103] transition hover:bg-[#7a5c0f] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005bd3]";
const btn2Sm = "inline-flex min-h-10 max-w-full items-center justify-center gap-1.5 rounded-lg border border-[#c9cccf] bg-white px-3 py-1.5 text-[13px] font-medium text-[#1a1d21] transition hover:bg-[#f6f6f7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005bd3]";
const btnDangerSm = "inline-flex min-h-10 max-w-full items-center justify-center gap-1.5 rounded-lg border border-[#e0b8b3] bg-white px-3 py-1.5 text-[13px] font-medium text-[#b3261e] transition hover:bg-[#fdf0ef] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b3261e]";
const card = "rounded-2xl border border-[#e3e3e3] bg-white p-5";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function deleteBook(fd: FormData) {
  "use server"; await requireAdmin();
  const id = str(fd, "bookId");
  if (!id) redirect("/admin/books");
  const ref = adminDb().collection("books").doc(id);
  const snap = await ref.get(); const data = snap.data() ?? {};
  // Remove reader assignments for this book, then best-effort storage cleanup
  // (a leftover private file is harmless; a dangling assignment is not).
  const access = await adminDb().collection("bookAccess").where("bookId", "==", id).get();
  await Promise.all(access.docs.map((d) => d.ref.delete()));
  await Promise.all([data.pdfPath, data.previewPdfPath, data.coverPath]
    .filter((v): v is string => typeof v === "string" && Boolean(v))
    .map((path) => deleteBookFile(path).catch(() => false)));
  await ref.delete();
  revalidatePath("/admin/books"); revalidatePath("/books");
  redirect("/admin/books");
}
async function createReader(fd: FormData) {
  "use server"; await requireAdmin();
  const loginId = str(fd, "loginId").toLowerCase();
  const password = str(fd, "password");
  if (!loginId || password.length < 6) redirect("/admin/books?error=reader");
  const existing = await adminDb().collection("bookReaders").where("loginId", "==", loginId).limit(1).get();
  if (!existing.empty) redirect("/admin/books?error=exists");
  await adminDb().collection("bookReaders").add({
    name: str(fd, "name"), loginId, contact: str(fd, "contact"),
    passwordHash: hashReaderPassword(password), active: true, createdAt: new Date().toISOString(),
  });
  revalidatePath("/admin/books"); redirect("/admin/books");
}
async function resetReaderPassword(fd: FormData) {
  "use server"; await requireAdmin();
  const password = str(fd, "password");
  if (password.length < 6) redirect("/admin/books?error=reader");
  await adminDb().collection("bookReaders").doc(str(fd, "readerId")).set({ passwordHash: hashReaderPassword(password) }, { merge: true });
  redirect("/admin/books");
}
async function toggleReader(fd: FormData) {
  "use server"; await requireAdmin();
  await adminDb().collection("bookReaders").doc(str(fd, "readerId")).set({ active: fd.get("active") === "true" }, { merge: true });
  revalidatePath("/admin/books"); redirect("/admin/books");
}
async function assignBook(fd: FormData) {
  "use server"; await requireAdmin();
  const readerId = str(fd, "readerId"), bookId = str(fd, "bookId");
  const snap = await adminDb().collection("bookAccess").where("readerId", "==", readerId).where("bookId", "==", bookId).limit(1).get();
  if (snap.empty) await adminDb().collection("bookAccess").add({ readerId, bookId, source: "manual", grantedAt: new Date().toISOString() });
  revalidatePath("/admin/books"); redirect("/admin/books");
}
async function revokeBook(fd: FormData) {
  "use server"; await requireAdmin();
  await adminDb().collection("bookAccess").doc(str(fd, "accessId")).delete();
  revalidatePath("/admin/books"); redirect("/admin/books");
}
async function decidePayment(fd: FormData) {
  "use server"; await requireAdmin();
  const reqId = str(fd, "requestId"), decision = str(fd, "decision");
  const ref = adminDb().collection("bookPaymentRequests").doc(reqId);
  const snap = await ref.get(); const data = snap.data();
  if (!data) redirect("/admin/books");
  if (decision === "reject") { await ref.set({ status: "rejected" }, { merge: true }); redirect("/admin/books"); }
  // Approve: find or create the reader (admin sets/shares the password),
  // then assign the book. One customer can hold many assignments.
  const loginId = str(fd, "loginId").toLowerCase() || String(data.contact ?? "").replace(/\D/g, "");
  const password = str(fd, "password");
  const existing = await adminDb().collection("bookReaders").where("loginId", "==", loginId).limit(1).get();
  let readerId = existing.docs[0]?.id;
  if (!readerId) {
    if (password.length < 6) redirect("/admin/books?error=reader");
    const created = await adminDb().collection("bookReaders").add({
      name: String(data.name ?? ""), loginId, contact: String(data.contact ?? ""),
      passwordHash: hashReaderPassword(password), active: true, createdAt: new Date().toISOString(),
    });
    readerId = created.id;
  }
  const accessSnap = await adminDb().collection("bookAccess").where("readerId", "==", readerId).where("bookId", "==", String(data.bookId)).limit(1).get();
  if (accessSnap.empty) await adminDb().collection("bookAccess").add({ readerId, bookId: String(data.bookId), source: "paid", grantedAt: new Date().toISOString() });
  await ref.set({ status: "approved", readerId, loginId }, { merge: true });
  revalidatePath("/admin/books"); redirect("/admin/books");
}

export default async function AdminBooksPage({ searchParams }: { searchParams: Promise<{ error?: string; edit?: string; saved?: string; uploadError?: string }> }) {
  await requireAdmin();
  const { error, edit, saved, uploadError } = await searchParams;
  let readersError = "";
  const guard = async <T,>(fn: () => Promise<T>, fallback: T): Promise<T> => { try { return await fn(); } catch { readersError = "Readers / access / payment requests could not be loaded from Firestore. Check Firebase env vars and permissions, then refresh — the lists below may be incomplete."; return fallback; } };
  const [{ books, error: booksError }, readers, access, requests] = await Promise.all([
    listBooksAdmin(),
    guard(listReaders, []), guard(listAccess, []), guard(listPaymentRequests, []),
  ]);
  const editing = edit ? books.find((b) => b.id === edit) : undefined;
  const displayTitle = (title: string) => title.trim() || "(Untitled book)";
  const bookTitle = (id: string) => { const b = books.find((x) => x.id === id); return b ? displayTitle(b.title) : id; };
  const readerName = (id: string) => readers.find((r) => r.id === id)?.name ?? id;
  return <div className="grid gap-6">
    <div><h1 className="text-2xl font-bold">Books &amp; readers</h1>
      <p className="mt-1 max-w-3xl text-sm text-[#5d6573]">Upload book PDFs (private), set free/paid + preview, create reader logins yourself (no self-registration), assign multiple books per customer, and approve payment requests. Customers pay Sadapay / Nayapay / JazzCash 0335-3826046, or by card once merchant keys are added.</p>
      <p className="mt-2 max-w-3xl rounded-xl bg-[#f6f6f7] p-4 text-sm leading-relaxed"><strong>Watermarking:</strong> every served copy is stamped on every page — the free preview shows “© Abdullah Naveed · Free preview”, and a signed-in reader copy shows “© Abdullah Naveed · Licensed to &lt;reader name&gt; — do not share”. The stored original PDF is never changed. Screenshots cannot be blocked by any website; the named watermark is the traceable protection.</p>
      {readersError && <p role="alert" className="mt-2 rounded-xl border border-[#f3c2bf] bg-[#fdeceb] p-3 text-sm font-semibold text-[#8c1d18]">{readersError}</p>}
      {booksStorageTestMode && <p role="status" className="mt-2 rounded-xl border border-[#f0dfae] bg-[#fff8e1] p-3 text-sm font-semibold text-[#6b5205]">{BOOKS_STORAGE_TEST_MODE_MESSAGE}</p>}
      {!booksStorageConfigured && <p role="alert" className="mt-2 rounded-xl border border-[#f0dfae] bg-[#fff8e1] p-3 text-sm font-semibold text-[#6b5205]">Book file uploads are not set up yet. {BOOKS_STORAGE_SETUP_MESSAGE}</p>}
      {!cardPaymentsConfigured && <p className="mt-2 rounded-xl border border-[#e3e3e3] bg-[#f6f6f7] p-3 text-sm text-[#5d6573]">Card payment is off (manual Sadapay/Nayapay/JazzCash is live). To enable cards, add Safepay merchant keys in Vercel env: SAFEPAY_PUBLIC_KEY, SAFEPAY_SECRET_KEY, SAFEPAY_ENV.</p>}
      {saved && <p role="status" className="mt-2 rounded-xl border border-[#bfe3c6] bg-[#eaf7ec] p-3 text-sm font-semibold text-[#1c6b2a]">Book saved — check the All books list for its PDF status. If Published was ticked, it is also visible on /books.</p>}
      {uploadError && <p role="alert" className="mt-2 rounded-xl border border-[#f3c2bf] bg-[#fdeceb] p-3 text-sm font-semibold text-[#8c1d18]">The book was saved, but the file upload failed: {uploadError}. Choose the file again in the form below and press Save, or upload it from the All books list — the book was not deleted.</p>}
      {error && <p className="mt-2 font-semibold text-[#b3261e]">Check the reader details: login ID must be unique and password at least 6 characters.</p>}
    </div>


    <section className={card}><div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold">All books ({books.length})</h2>
      <a href="#book-form" className={btn2}>+ Add new book</a></div>
      {booksError ? <p role="alert" className="rounded-xl border border-[#f0c9c6] bg-[#fdf0ef] p-4 text-sm font-semibold text-[#b3261e]">{booksError}</p>
      : books.length === 0 ? <p className="text-sm text-[#5d6573]">No books yet. <a href="#book-form" className="font-bold underline">Add the first book below</a> — enter the title, choose the PDF there, and press Save book.</p>
      : <div className="grid gap-4">{books.map((b) => <article key={b.id} className="rounded-xl border border-[#e3e3e3] p-4">
        <div className="flex flex-wrap items-start gap-4">
          {b.coverPath
            ? <img src={`/api/admin/books/cover?id=${encodeURIComponent(b.id)}`} alt="" width={64} height={88} className="h-[88px] w-16 rounded-lg border border-[#e3e3e3] object-cover" />
            : <div aria-hidden className="flex h-[88px] w-16 items-center justify-center rounded-lg border border-dashed border-[#c9c9c9] bg-[#faf7ef] text-[10px] font-bold text-[#5d6573]">Auto cover from PDF</div>}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><strong>{displayTitle(b.title)}</strong>
              <span className="rounded-full bg-[#f2e5c6] px-3 py-1 text-xs font-bold">{b.isFree ? "Free" : priceLabel(b)}</span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${b.published ? "bg-[#e2f2e4] text-[#1c6b2a]" : "bg-[#eeeeee] text-[#5d6573]"}`}>{b.published ? "Published" : "Draft"}</span></div>
            <p className="mt-2 text-xs text-[#5d6573]">ID: {b.id} · Sort order: {b.order} · Preview pages: {b.previewPages}</p>
            <p className="mt-1 text-xs text-[#5d6573]">PDF: {b.pdfPath ? "uploaded" : "not uploaded"} · Preview PDF: {b.previewPdfPath ? "uploaded" : "none"} · Cover: {b.coverPath ? "uploaded" : "none — a designed placeholder cover shows on the site until you upload one below"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/admin/books?edit=${encodeURIComponent(b.id)}#book-form`} className={btn2Sm}>Edit</Link>
              {b.published && <Link href={`/books/${b.id}`} className={btn2Sm}>View on site</Link>}
              <form action={deleteBook}><input type="hidden" name="bookId" value={b.id} />
                <ConfirmButton message={`Delete "${displayTitle(b.title)}" permanently? Its reader assignments will also be removed.`} className={btnDangerSm}>Delete</ConfirmButton></form>
            </div>
          </div>
        </div>
        <div className="mt-3 max-w-xl"><AdminBookUpload bookId={b.id} /></div>
      </article>)}</div>}
    </section>

    <section id="book-form" className={card}><h2 className="mb-4 text-lg font-bold">{editing ? `Edit book: ${displayTitle(editing.title)}` : "Add / edit book"}</h2>
      <BookSaveForm key={editing?.id ?? "new"} className="grid gap-4 md:grid-cols-2" testMode={booksStorageTestMode}>
        <label className={label}>Existing book (leave “New” to create)<select name="id" className={input} defaultValue={editing?.id ?? ""}><option value="">New book</option>{books.map((b) => <option key={b.id} value={b.id}>{displayTitle(b.title)}</option>)}</select></label>
        <label className={label}>Title *<input name="title" required className={input} defaultValue={editing?.title ?? ""} /></label>
        <DescriptionField className={`${label} md:col-span-2`} inputClassName={input} defaultValue={editing?.description ?? ""} />
        <label className={label}>URL handle (slug)<input name="slug" className={input} placeholder="e.g. prompt-books" defaultValue={editing?.slug ?? ""} /><span className="text-xs font-normal text-[#5d6573]">Leave blank to generate it from the title. Page: /books/this-handle</span></label>
        <label className={label}>Price (PKR, paid books)<input name="pricePkr" type="number" min="0" className={input} placeholder="e.g. 1499" defaultValue={editing?.pricePkr ?? ""} /></label>
        <label className={label}>Free preview pages (auto from full PDF)<input name="previewPages" type="number" min="1" max="50" className={input} placeholder="5" defaultValue={editing?.previewPages ?? 5} /><span className="text-xs font-normal text-[#5d6573]">First pages shown free automatically from the book PDF (default 5). Upload a separate preview PDF only if you want different pages. Cover: first page is used automatically unless you upload a cover image.</span></label>
        <label className={`${label} md:col-span-2`}>Free preview text (paste the free pages/prompts — shown publicly)<textarea name="previewText" rows={6} className={input} defaultValue={editing?.previewText ?? ""} /></label>
        <BookFileFields hasPdf={Boolean(editing?.pdfPath)} hasPreviewPdf={Boolean(editing?.previewPdfPath)} hasCover={Boolean(editing?.coverPath)} testMode={booksStorageTestMode} />
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="isFree" defaultChecked={editing?.isFree ?? false} /> Free book</label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="published" defaultChecked={editing?.published ?? false} /> Published (visible on /books)</label>
        <label className={label}>Sort order<input name="order" type="number" className={input} defaultValue={editing?.order ?? 0} /></label>
        <div className="md:col-span-2"><SearchListing key={editing?.id ?? "new"} initialTitle={editing?.seoTitle ?? ""} initialDescription={editing?.seoDescription ?? ""} initialOgImage={editing?.ogImage ?? ""} fallbackTitle={editing?.title ?? ""} fallbackDescription={editing?.description ?? ""} siteName={site.name} siteUrl={SITE_URL} path={editing ? `/books/${editing.slug || editing.id}` : ""} recordKey="books" id={editing?.id} /></div>
        <div className="flex flex-wrap items-center gap-2 md:col-span-2"><button className={btn}>{editing ? "Save changes" : "Save book"}</button>{editing && <Link href="/admin/books#book-form" className={btn2}>Cancel edit / new book</Link>}</div>
      </BookSaveForm>
      <p className="mt-3 text-sm text-[#5d6573]">Choose the PDF / preview PDF / cover in the form above — Save book saves the book and its files in one action. You can also upload or replace files later from the All books list. The preview PDF must contain ONLY the free pages.</p>
    </section>


    <section className={card}><h2 className="mb-4 text-lg font-bold">Payment requests ({requests.filter((r) => r.status === "pending").length} pending)</h2>
      {requests.length === 0 ? <p className="text-sm text-[#5d6573]">No payment requests yet.</p> :
      <div className="grid gap-4">{requests.map((r) => <article key={r.id} className="rounded-xl border border-[#e3e3e3] p-4">
        <p className="text-sm"><strong>{r.name}</strong> · {r.contact} · {r.bookTitle} · {r.method} · Ref: {r.reference} · <strong>{r.status}</strong>{r.note ? ` · ${r.note}` : ""}</p>
        {r.status === "pending" && <form action={decidePayment} className="mt-3 flex flex-wrap items-end gap-3">
          <input type="hidden" name="requestId" value={r.id} />
          <label className={label}>Reader login ID<input name="loginId" className={input} placeholder="e.g. customer mobile" /></label>
          <label className={label}>Set password (new readers)<input name="password" className={input} placeholder="You share this yourself" /></label>
          <button className={btnSm} name="decision" value="approve">Approve + assign book</button>
          <button className={btn2Sm} name="decision" value="reject">Reject</button>
        </form>}
      </article>)}</div>}
    </section>

    <section className={card}><h2 className="mb-4 text-lg font-bold">Create reader (you give the login + password)</h2>
      <form action={createReader} className="grid gap-4 md:grid-cols-4">
        <label className={label}>Customer name *<input name="name" required className={input} /></label>
        <label className={label}>Login ID *<input name="loginId" required className={input} placeholder="e.g. mobile number" /></label>
        <label className={label}>Contact<input name="contact" className={input} /></label>
        <label className={label}>Password *<input name="password" required minLength={6} className={input} /></label>
        <div><button className={btn}>Create reader</button></div>
      </form>
    </section>

    <section className={card}><h2 className="mb-4 text-lg font-bold">Readers &amp; assignments</h2>
      {readers.length === 0 ? <p className="text-sm text-[#5d6573]">No readers yet.</p> :
      <div className="grid gap-4">{readers.map((r) => <article key={r.id} className="rounded-xl border border-[#e3e3e3] p-4">
        <p className="text-sm"><strong>{r.name}</strong> · Login: {r.loginId} · {r.contact} · {r.active ? "Active" : "Disabled"}</p>
        <ul className="mt-2 grid gap-1 text-sm">{access.filter((a) => a.readerId === r.id).map((a) => <li key={a.id} className="flex flex-wrap items-center gap-3">
          <span>{bookTitle(a.bookId)} <span className="text-[#5d6573]">({a.source})</span></span>
          <form action={revokeBook}><input type="hidden" name="accessId" value={a.id} /><button className={btnDangerSm}>Revoke</button></form></li>)}
          {access.filter((a) => a.readerId === r.id).length === 0 && <li className="text-[#5d6573]">No books assigned.</li>}</ul>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <form action={assignBook} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="readerId" value={r.id} />
            <label className={label}>Assign book<select name="bookId" className={input}>{books.map((b) => <option key={b.id} value={b.id}>{displayTitle(b.title)}</option>)}</select></label>
            <button className={btnSm}>Assign</button>
          </form>
          <form action={resetReaderPassword} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="readerId" value={r.id} />
            <label className={label}>New password<input name="password" className={input} /></label>
            <button className={btn2Sm}>Reset password</button>
          </form>
          <form action={toggleReader}><input type="hidden" name="readerId" value={r.id} /><input type="hidden" name="active" value={String(!r.active)} />
            <button className={btn2Sm}>{r.active ? "Disable login" : "Enable login"}</button></form>
        </div>
      </article>)}</div>}
      <p className="mt-3 text-sm text-[#5d6573]">Assignments total: {access.length}. Reader names appear as watermark on their licensed copies.</p>
    </section>
  </div>;
}
