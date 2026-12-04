import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getWorkspaceIdentity } from "@/lib/admin-auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default async function LoginPage() {
  const identity = await getWorkspaceIdentity();
  if (identity) redirect(identity.role === "admin" ? "/admin" : "/admin/staff");
  return (
    <div className="mx-auto flex min-h-[100svh] max-w-sm flex-col justify-center px-5">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Admin</h1>
      <LoginForm />
    </div>
  );
}
