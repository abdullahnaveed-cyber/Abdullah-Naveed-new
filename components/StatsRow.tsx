export function StatsRow({ items = [] }: { items?: { value: string; label: string }[] }) {
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <ul className="grid grid-cols-2 gap-6 rounded-card bg-card p-6 md:grid-cols-4">
        {items.map((s) => (
          <li key={s.label}>
            <p className="text-2xl font-bold tracking-tight">{s.value}</p>
            <p className="text-sm text-muted">{s.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}