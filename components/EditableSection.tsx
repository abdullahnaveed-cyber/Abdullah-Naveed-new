"use client";

import { useEffect, useState, type ReactNode } from "react";

type Props = {
  id: string;
  label?: string;
  className?: string;
  children: ReactNode;
};

// Site ke normal visitors ke liye ye sirf wrapper hai.
// Jab page admin editor ke iframe ke andar khula ho, to hover par outline aata hai,
// aur click par section ka naam editor ko bheja jata hai, jo sidebar khol deta hai.
export function EditableSection({ id, label, className, children }: Props) {
  const [inEditor, setInEditor] = useState(false);

  useEffect(() => {
    setInEditor(window.parent !== window);
  }, []);

  function onClickCapture(e: React.MouseEvent<HTMLDivElement>) {
    if (!inEditor) return;
    e.preventDefault();
    e.stopPropagation();
    window.parent.postMessage(
      { type: "edit-section", section: id, label: label ?? id },
      window.location.origin,
    );
  }

  const editorClasses = inEditor
    ? "group relative cursor-pointer outline-2 outline-dashed outline-offset-4 outline-transparent transition hover:outline-[#005bd3]"
    : "";

  return (
    <div
      data-edit-section={id}
      onClickCapture={onClickCapture}
      className={`${editorClasses} ${className ?? ""}`.trim()}
    >
      {inEditor && label && (
        <span className="pointer-events-none absolute left-2 top-2 z-50 hidden rounded bg-[#005bd3] px-2 py-0.5 text-xs text-white group-hover:block">
          {label}
        </span>
      )}
      {children}
    </div>
  );
}
