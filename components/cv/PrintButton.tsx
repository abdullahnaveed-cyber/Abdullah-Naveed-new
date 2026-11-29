"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-full bg-brand px-6 py-3 text-sm font-medium text-white transition hover:opacity-90"
    >
      Download CV (PDF)
    </button>
  );
}
