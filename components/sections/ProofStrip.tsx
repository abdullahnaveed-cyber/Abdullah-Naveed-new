import { currentOrgs, pastOrgs } from "@/data/home";

const Pill = ({ name, muted = false }: { name: string; muted?: boolean }) => (
  <li className={`rounded-full px-5 py-2.5 text-sm font-semibold tracking-tight ${muted ? "bg-transparent text-muted ring-1 ring-line" : "bg-white text-ink"}`}>
    {name}
  </li>
);

export function ProofStrip() {
  return (
    <section aria-label="Where I work" className="mx-auto max-w-7xl px-5 py-8 md:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
        <h2 className="text-sm text-muted md:w-24">Currently</h2>
        <ul className="flex flex-wrap gap-2">{currentOrgs.map((o) => <Pill key={o} name={o} />)}</ul>
      </div>
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
        <h2 className="text-sm text-muted md:w-24">Previously</h2>
        <ul className="flex flex-wrap gap-2">{pastOrgs.map((o) => <Pill key={o} name={o} muted />)}</ul>
      </div>
    </section>
  );
}
