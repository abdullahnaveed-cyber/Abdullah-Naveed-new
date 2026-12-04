import Link from "next/link";
import type { ReactNode } from "react";

export const btn = "inline-flex min-h-10 max-w-full items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005bd3]";
export const btnDark = `${btn} bg-[#303030] text-white shadow-sm hover:bg-[#1a1a1a]`;
export const btnLight = `${btn} border border-[#c9cccf] bg-white text-[#1a1d21] hover:bg-[#f6f6f7]`;
export const btnDanger = `${btn} bg-[#d72c0d] text-white hover:bg-[#b52208]`;
export const input = "min-h-10 w-full min-w-0 rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm text-[#1a1d21] focus:border-[#005bd3] focus:outline-none focus:ring-2 focus:ring-[#005bd3]/20";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-2xl border border-[#e5e5e8] bg-white shadow-[0_2px_8px_rgba(24,25,30,0.04)] ${className}`}>{children}</section>;
}

export function CardHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebebeb] px-5 py-4">
      <h2 className="text-sm font-semibold text-[#1a1d21]">{title}</h2>
      {action}
    </div>
  );
}

const tones = {
  neutral: "bg-[#ebebeb] text-[#303030]",
  success: "bg-[#aee9d1] text-[#005d3b]",
  info: "bg-[#b4e1fa] text-[#004c6d]",
  warning: "bg-[#ffd79d] text-[#4e3000]",
  highlight: "bg-[#fff5b8] text-[#5c4a00]",
  critical: "bg-[#fed3d1] text-[#8e1f0b]",
} as const;
export type Tone = keyof typeof tones;

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${tones[tone]}`}>{children}</span>;
}

export function PageHeader({ title, crumb, actions, badges }: { title: string; crumb?: { label: string; href: string }; actions?: ReactNode; badges?: ReactNode }) {
  return (
    <div className="mb-6">
      {crumb && (
        <Link href={crumb.href} className="mb-2 inline-flex items-center gap-1 text-sm text-[#616161] hover:text-[#1a1d21]">
          ← {crumb.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="break-words text-2xl font-semibold tracking-tight text-[#1a1d21] sm:text-[28px]">{title}</h1>
          {badges}
        </div>
        {actions && <div className="admin-page-actions flex min-w-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <Card className="p-3 sm:p-5">
      <p className="text-sm text-[#616161]">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums sm:text-3xl text-[#1a1d21]">{value}</p>
    </Card>
  );
}

export function Notice({ kind, children }: { kind: "error" | "success"; children: ReactNode }) {
  const cls = kind === "error" ? "border-[#e0b8b3] bg-[#fff1f0] text-[#8e1f0b]" : "border-[#b5e5d1] bg-[#f1fbf6] text-[#005d3b]";
  return <div role={kind === "error" ? "alert" : "status"} className={`mb-6 rounded-lg border px-4 py-3 text-sm ${cls}`}>{children}</div>;
}
