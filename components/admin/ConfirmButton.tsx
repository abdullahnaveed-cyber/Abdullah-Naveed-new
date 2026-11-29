"use client";
import type { ReactNode } from "react";

// A delete button inside a form. Asks first, so one click can't remove data by mistake.
export function ConfirmButton({ message, className, children }: { message: string; className?: string; children: ReactNode }) {
  return (
    <button type="submit" className={className} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
