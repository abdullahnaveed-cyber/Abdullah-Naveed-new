"use client";
import { useEffect, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Notice } from "./ui";

type Result = { error?: string } | void;

// Keeps what the admin typed when validation fails, warns before leaving with unsaved changes,
// and shows the error next to the form instead of wiping it.
export function SaveForm({ id, action, children, onSaved }: { id: string; action: (fd: FormData) => Promise<Result>; children: ReactNode; onSaved?: () => void }) {
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    const guard = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && a.origin === window.location.origin && a.pathname !== window.location.pathname && !a.target) {
        if (!window.confirm("You have unsaved changes. Leave this page anyway?")) { e.preventDefault(); e.stopPropagation(); }
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", guard, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", guard, true);
    };
  }, [dirty]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError("");
    startTransition(async () => {
      const res = await action(fd);
      if (res && res.error) setError(res.error);
      else { setDirty(false); onSaved?.(); }
    });
  }

  return (
    <form id={id} onSubmit={onSubmit} onChange={() => setDirty(true)} onInput={() => setDirty(true)} aria-busy={pending} className="space-y-6">
      {error && <Notice kind="error">{error}</Notice>}
      {dirty && !pending && !error && <p className="text-xs text-[#8a6100]">You have unsaved changes.</p>}
      {children}
    </form>
  );
}
