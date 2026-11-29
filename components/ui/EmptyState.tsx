export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-ink/25 bg-white/50 p-8 text-center text-sm text-muted">
      {children}
    </div>
  );
}
