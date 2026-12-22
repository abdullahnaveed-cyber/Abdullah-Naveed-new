// Instant navigation feedback: without this, a click on a server-rendered
// page (Firestore data) showed NO change until the next page arrived, so
// visitors clicked again and again thinking the button had not registered.
export default function Loading() {
  return <div aria-busy="true" aria-label="Loading page" className="mx-auto max-w-7xl px-5 pt-32 md:px-8">
    <div className="page-load-bar" aria-hidden="true"><span /></div>
    <div className="animate-pulse" aria-hidden="true">
      <div className="h-4 w-36 rounded-full bg-black/10" />
      <div className="mt-5 h-12 w-2/3 max-w-xl rounded-2xl bg-black/10" />
      <div className="mt-4 h-4 w-1/2 max-w-md rounded-full bg-black/10" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-52 rounded-3xl bg-black/[0.06]" />)}
      </div>
    </div>
    <p className="sr-only" role="status">Loading…</p>
  </div>;
}
