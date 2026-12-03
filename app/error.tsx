"use client";
import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="ui-recovery" aria-labelledby="error-heading">
      <div className="ui-recovery-card">
        <div>
          <p className="ui-recovery-kicker">Temporary interruption</p>
          <h1 id="error-heading" className="ui-recovery-title">Something went wrong.</h1>
          <p className="ui-recovery-copy">The page could not load. Try again, or return to the homepage.</p>
          <div className="ui-recovery-actions">
            <button type="button" onClick={reset} data-cta="error-retry" className="ui-recovery-primary">Try again</button>
            <Link href="/" className="ui-recovery-secondary">Back to homepage</Link>
          </div>
        </div>
        <aside className="ui-recovery-aside" aria-label="Recovery guidance">
          <span className="ui-recovery-symbol" aria-hidden="true">!</span>
          <p>If this continues, use the contact page to report the issue.</p>
        </aside>
      </div>
    </section>
  );
}
