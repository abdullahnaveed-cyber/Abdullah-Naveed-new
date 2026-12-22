import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb } from "@/lib/firebase-admin";
import { hashReaderPassword, listAccess, listBooks, listPaymentRequests, listReaders, priceLabel } from "@/lib/books";
import { AdminBookUpload } from "@/components/books/BookClient";

export const dynamic = "force-dynamic";
const input = "w-full rounded-lg border border-[#d8d8d8] px-3 py-2.5 text-sm";
const label = "grid gap-1 text-sm font-semibold";
const btn = "rounded-full bg-[#cc991d] px-5 py-2.5 text-sm font-bold text-[#2b2103] hover:bg-[#7a5c0f] hover:text-white";
const btn2 = "rounded-full border border-[#353434] px-4 py-2 text-sm font-bold hover:bg-[#353434] hover:text-white";
const card = "rounded-2xl border border-[#e3e3e3] bg-white p-5";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function saveBook(fd: FormData) {
  "use server"; await requireAdmin();
  const id = str(fd, "id") || adminDb().collection("books").doc().id;
  const price = Number(str(fd, "pricePkr"));
  await adminDb().collection("books").doc(id).set({
    title: str(fd, "title"), description: str(fd, "description"),
    isFree: fd.get("isFree") === "on",
    pricePkr: Number.isFinite(price) && price > 0 ? price : null,
    previewPages: Math.max(0, Math.min(50, Number(str(fd, "previewPages")) || 0)),
    previewText: str(fd, "previewText"),
    published: fd.get("published") === "on",
    order: Number(str(fd, "order")) || 0,
    updatedAt: new Date().toISOString(),
  }, { merge: true });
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

export default async function AdminBooksPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const [books, readers, access, requests] = await Promise.all([listBooks(false), listReaders(), listAccess(), listPaymentRequests()]);
  const bookTitle = (id: string) => books.find((b) => b.id === id)?.title ?? id;
  const readerName = (id: string) => readers.find((r) => r.id === id)?.name ?? id;
  return <div className="grid gap-6">
    <div><h1 className="text-2xl font-bold">Books &amp; readers</h1>
      <p className="mt-1 max-w-3xl text-sm text-[#5d6573]">Upload book PDFs (private), set free/paid + preview, create reader logins yourself (no self-registration), assign multiple books per customer, and approve payment requests. Customers pay Sadapay / Nayapay / JazzCash 0335-3826046, or by card once merchant keys are added.</p>
      {error && <p className="mt-2 font-semibold text-[#b3261e]">Check the reader details: login ID must be unique and password at least 6 characters.</p>}
    </div>

    <section className={card}><h2 className="mb-4 text-lg font-bold">Add / edit book</h2>
      <form action={saveBook} className="grid gap-4 md:grid-cols-2">
        <label className={label}>Existing book (leave “New” to create)<select name="id" className={input} defaultValue=""><option value="">New book</option>{books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}</select></label>
        <label className={label}>Title *<input name="title" required className={input} /></label>
        <label className={`${label} md:col-span-2`}>Description<textarea name="description" rows={3} className={input} /></label>
        <label className={label}>Price (PKR, paid books)<input name="pricePkr" type="number" min="0" className={input} placeholder="e.g. 1499" /></label>
        <label className={label}>Free preview pages/prompts count<input name="previewPages" type="number" min="0" max="50" className={input} placeholder="e.g. 5" /></label>
        <label className={`${label} md:col-span-2`}>Free preview text (paste the free pages/prompts — shown publicly)<textarea name="previewText" rows={6} className={input} /></label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="isFree" /> Free book</label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="published" /> Published (visible on /books)</label>
        <label className={label}>Sort order<input name="order" type="number" className={input} defaultValue="0" /></label>
        <div><button className={btn}>Save book</button></div>
      </form>
      <p className="mt-3 text-sm text-[#5d6573]">After saving, upload the PDF / preview PDF / cover from the book list below. Preview PDF must contain ONLY the free pages.</p>
    </section>

    <section className={card}><h2 className="mb-4 text-lg font-bold">Books ({books.length})</h2>
      {books.length === 0 ? <p className="text-sm text-[#5d6573]">No books yet. Add the first book above.</p> :
      <div className="grid gap-4">{books.map((b) => <article key={b.id} className="rounded-xl border border-[#e3e3e3] p-4">
        <div className="flex flex-wrap items-center gap-3"><strong>{b.title}</strong>
          <span className="rounded-full bg-[#f2e5c6] px-3 py-1 text-xs font-bold">{b.isFree ? "Free" : priceLabel(b)}</span>
          <span className="text-xs font-semibold">{b.published ? "Published" : "Draft"}</span>
          <span className="text-xs text-[#5d6573]">PDF: {b.pdfPath || "not uploaded"} · Preview PDF: {b.previewPdfPath || "none"} · Cover: {b.coverPath || "none"}</span></div>
        <div className="mt-3 max-w-xl"><AdminBookUpload bookId={b.id} /></div>
      </article>)}</div>}
    </section>

    <section className={card}><h2 className="mb-4 text-lg font-bold">Payment requests ({requests.filter((r) => r.status === "pending").length} pending)</h2>
      {requests.length === 0 ? <p className="text-sm text-[#5d6573]">No payment requests yet.</p> :
      <div className="grid gap-4">{requests.map((r) => <article key={r.id} className="rounded-xl border border-[#e3e3e3] p-4">
        <p className="text-sm"><strong>{r.name}</strong> · {r.contact} · {r.bookTitle} · {r.method} · Ref: {r.reference} · <strong>{r.status}</strong>{r.note ? ` · ${r.note}` : ""}</p>
        {r.status === "pending" && <form action={decidePayment} className="mt-3 flex flex-wrap items-end gap-3">
          <input type="hidden" name="requestId" value={r.id} />
          <label className={label}>Reader login ID<input name="loginId" className={input} placeholder="e.g. customer mobile" /></label>
          <label className={label}>Set password (new readers)<input name="password" className={input} placeholder="You share this yourself" /></label>
          <button className={btn} name="decision" value="approve">Approve + assign book</button>
          <button className={btn2} name="decision" value="reject">Reject</button>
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
          <form action={revokeBook}><input type="hidden" name="accessId" value={a.id} /><button className={btn2}>Revoke</button></form></li>)}
          {access.filter((a) => a.readerId === r.id).length === 0 && <li className="text-[#5d6573]">No books assigned.</li>}</ul>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <form action={assignBook} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="readerId" value={r.id} />
            <label className={label}>Assign book<select name="bookId" className={input}>{books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}</select></label>
            <button className={btn}>Assign</button>
          </form>
          <form action={resetReaderPassword} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="readerId" value={r.id} />
            <label className={label}>New password<input name="password" className={input} /></label>
            <button className={btn2}>Reset password</button>
          </form>
          <form action={toggleReader}><input type="hidden" name="readerId" value={r.id} /><input type="hidden" name="active" value={String(!r.active)} />
            <button className={btn2}>{r.active ? "Disable login" : "Enable login"}</button></form>
        </div>
      </article>)}</div>}
      <p className="mt-3 text-sm text-[#5d6573]">Assignments total: {access.length}. Reader names appear as watermark on their licensed copies.</p>
    </section>
  </div>;
}
