"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Keeps the public footer/cookie notice off the admin screens.
export function HideOnAdmin({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/admin") ? null : <>{children}</>;
}
