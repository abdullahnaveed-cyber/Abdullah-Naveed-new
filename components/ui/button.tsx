import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Common = { variant?: "primary" | "ghost"; className?: string; children: ReactNode; "data-cta"?: string };
type AsLink = Common & { href: string; onClick?: never };
type AsButton = Common & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;

const base =
  "inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60";
const variants = {
  primary: "bg-brand text-ink hover:bg-brand-dark hover:text-white",
  ghost: "bg-white/70 text-ink hover:bg-white",
};

export function Button(props: AsLink | AsButton) {
  const { variant = "primary", className, children, ...rest } = props;
  const cls = cn(base, variants[variant], className);
  if ("href" in rest && rest.href) {
    const { href, ...a } = rest as { href: string; "data-cta"?: string };
    return <Link href={href} className={cls} {...a}>{children}</Link>;
  }
  return <button type="button" className={cls} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>{children}</button>;
}
