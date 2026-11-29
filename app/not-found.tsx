import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-start justify-center gap-4 px-6">
      <p className="text-sm uppercase tracking-wider text-[#F5A524]">404</p>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-900">
        This page doesn&rsquo;t exist
      </h1>
      <p className="text-slate-600">
        The link may be old or mistyped. Head back home or pick a path from the menu.
      </p>
      <Link
        href="/"
        data-cta="404-home"
        className="mt-2 inline-flex items-center rounded-full bg-[#F5A524] px-5 py-2.5 text-sm font-medium text-[#0B1020] transition hover:bg-[#e0951c]"
      >
        Go to the home page
      </Link>
    </section>
  );
}
