import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Page not found | Abdullah Naveed", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <section className="ui-recovery" aria-labelledby="recovery-heading">
      <div className="ui-recovery-card">
        <div>
          <p className="ui-recovery-kicker">Page not found</p>
          <h1 id="recovery-heading" className="ui-recovery-title">This page is not available.</h1>
          <p className="ui-recovery-copy">The link may be old or mistyped. Return to the homepage to continue exploring, or contact me for help.</p>
          <div className="ui-recovery-actions">
            <Link href="/" data-cta="404-home" className="ui-recovery-primary">Back to homepage</Link>
            <Link href="/contact" className="ui-recovery-secondary">Contact</Link>
            <Link href="/training" className="ui-recovery-secondary">Courses</Link>
            <Link href="/books" className="ui-recovery-secondary">Books</Link>
          </div>
        </div>
        <aside className="ui-recovery-aside" aria-label="Page status">
          <span className="ui-recovery-symbol" aria-hidden="true">404</span>
          <p>Use the main navigation to find another page.</p>
        </aside>
      </div>
    </section>
  );
}
