"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { clientAuth, clientConfigured } from "@/lib/firebase-client";

const field = "w-full rounded-card border border-line bg-white px-4 py-3 text-sm";

// Turns Firebase error codes into messages that say what is actually wrong.
function loginMessage(err: unknown) {
  const code = typeof err === "object" && err && "code" in err ? String((err as { code: unknown }).code) : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "Invalid email or password.";
    case "auth/operation-not-allowed":
      return "Email/Password sign-in is not enabled in Firebase Authentication.";
    case "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
    case "auth/invalid-api-key":
      return "Firebase API key is wrong. Check NEXT_PUBLIC_FIREBASE_API_KEY and redeploy.";
    case "auth/unauthorized-domain":
      return "This domain isn't added in Firebase Authentication > Settings > Authorized domains.";
    case "auth/user-disabled":
      return "This Firebase user is disabled.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
  }
  if (code) return `Sign-in failed (${code}).`;
  return err instanceof Error && err.message ? err.message : "Sign-in failed.";
}

export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError("");
    try {
      const auth = clientAuth();
      const cred = await signInWithEmailAndPassword(auth, String(f.get("email")), String(f.get("password")));
      const res = await fetch("/api/admin/session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: await cred.user.getIdToken() }),
      });
      await signOut(auth); // the server cookie is the session; no client-side session needed
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Sign-in failed.");
      const result = await res.json();
      router.replace(result.role === "staff" ? "/admin/staff" : "/admin");
      router.refresh();
    } catch (err) {
      console.error("admin login failed", err);
      setError(loginMessage(err));
      setBusy(false);
    }
  }

  if (!clientConfigured) {
    return <p className="rounded-card bg-white p-5 text-sm text-red-700">Firebase web config is missing. Add the NEXT_PUBLIC_FIREBASE_* variables in Vercel and redeploy.</p>;
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-panel bg-card p-6">
      <div>
        <label htmlFor="a-email" className="mb-1 block text-sm font-medium">Email</label>
        <input id="a-email" name="email" type="email" required autoComplete="username" className={field} />
      </div>
      <div>
        <label htmlFor="a-pass" className="mb-1 block text-sm font-medium">Password</label>
        <input id="a-pass" name="password" type="password" required autoComplete="current-password" className={field} />
      </div>
      <button type="submit" disabled={busy} className="w-full rounded-full bg-brand px-6 py-3 text-sm font-medium text-ink hover:bg-brand-dark hover:text-white disabled:opacity-60">{busy ? "Signing in…" : "Sign in"}</button>
      <p aria-live="polite" className="min-h-5 text-sm text-red-700">{error}</p>
    </form>
  );
}
