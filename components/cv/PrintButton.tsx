"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="min-h-11 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-ink transition hover:opacity-90"
    >
      Download CV (PDF)
    </button>
  );
}
