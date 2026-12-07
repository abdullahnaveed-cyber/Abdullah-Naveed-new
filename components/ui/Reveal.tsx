import type { ReactNode } from 'react';
// The shared public motion controller handles headings and cards. Do not hide content before hydration.
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
