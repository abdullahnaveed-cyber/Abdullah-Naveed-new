// Roles share the global hero entrance; do not run a second independent animation.
export function HeroRoles({ roles }: { roles: string[] }) {
  return (
    <ol className="flex flex-col items-end gap-1.5">
      {roles.map((role, i) => (
        <li key={`${i}-${role}`} className="flex min-w-0 items-baseline justify-end gap-2 text-right">
          <span className="text-[0.65rem] italic text-ink/70 sm:text-[0.75rem]">({String(i + 1).padStart(2, "0")})</span>
          <span className="text-[0.8rem] italic tracking-tight text-ink sm:text-[0.9rem] md:text-[1.05rem]">{role}</span>
        </li>
      ))}
    </ol>
  );
}
