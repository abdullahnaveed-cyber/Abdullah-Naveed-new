"use client";
import { createContext, useContext, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Notice, btnDark, btnLight } from "./ui";
const PendingContext = createContext(false);
export function RecordSaveButtons({ another }: { another: boolean }) {
  const pending = useContext(PendingContext);
  return <div className="admin-record-save flex flex-wrap items-center gap-2">
    <button type="submit" name="saveIntent" value="save" disabled={pending} className={btnDark}>{pending ? "Saving…" : "Save"}</button>
    {another && <button type="submit" name="saveIntent" value="another" disabled={pending} className={btnLight}>Save &amp; add another</button>}
  </div>;
}
type Result = { error?: string } | void;
export function SaveForm({ id, action, children, onSaved }: { id: string; action: (fd: FormData) => Promise<Result>; children: ReactNode; onSaved?: () => void }) {
  const [error, setError] = useState("");const [dirty, setDirty] = useState(false);const [pending, startTransition] = useTransition();const submitting = useRef(false);const errorRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    const guard = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && a.origin === window.location.origin && (a.pathname !== window.location.pathname || a.search !== window.location.search) && !a.target) {
        if (!window.confirm("You have unsaved changes. Leave this page anyway?")) { e.preventDefault(); e.stopPropagation(); }
      }
    };
    window.addEventListener("beforeunload", warn);document.addEventListener("click", guard, true);
    return () => {window.removeEventListener("beforeunload", warn);document.removeEventListener("click", guard, true);};
  }, [dirty]);
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();if (submitting.current) return;
    if (e.currentTarget.querySelector('[data-image-processing="true"]')) { setError("Please finish processing the image before saving."); return; }
    const invalid=e.currentTarget.querySelector<HTMLElement>('[data-rich-content-invalid="true"]');if(invalid){setError('Review the description or finish the Word import before saving.');invalid.scrollIntoView({block:'center'});return;}
    const fd = new FormData(e.currentTarget);const submitter = (e.nativeEvent as SubmitEvent).submitter;
    if (submitter instanceof HTMLButtonElement && submitter.name === "saveIntent") fd.set("saveIntent", submitter.value);
    submitting.current = true;setError("");
    startTransition(async () => {try {const res = await action(fd);if (res && res.error) setError(res.error);else { setDirty(false); onSaved?.(); }} finally { submitting.current = false; }});
  }
  return <form id={id} onSubmit={onSubmit} onChange={() => setDirty(true)} onInput={() => setDirty(true)} onInvalidCapture={e=>{const el=e.target;if(el instanceof HTMLElement){for(let parent=el.parentElement;parent&&parent!==e.currentTarget;parent=parent.parentElement)if(parent instanceof HTMLDetailsElement)parent.open=true;}}} aria-busy={pending} className="space-y-6">
      {error && <div ref={errorRef} tabIndex={-1} className="scroll-mt-24"><Notice kind="error">{error}</Notice></div>}
      {dirty && !pending && !error && <p role="status" className="text-xs text-[#8a6100]">You have unsaved changes.</p>}
      <PendingContext.Provider value={pending}>{children}</PendingContext.Provider>
    </form>;
}
