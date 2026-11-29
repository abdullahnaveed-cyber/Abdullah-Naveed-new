"use client";
import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-4xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="text-muted">The page failed to load. Try again, and if it keeps happening, contact me.</p>
      <Button onClick={reset} data-cta="error-retry">Try again</Button>
    </section>
  );
}
