"use client";
import { motion, useReducedMotion } from "framer-motion";

// Roles sit on the right, one under another, at 60% of the previous size.
export function HeroRoles({ roles }: { roles: string[] }) {
  const reduce = useReducedMotion();
  return (
    <ol className="flex flex-col items-end gap-1">
      {roles.map((role, i) => (
        <motion.li
          key={`${i}-${role}`}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : 0.25 + i * 0.12, ease: "easeOut" }}
          className="flex min-w-0 items-baseline gap-2 text-right"
        >
          <span className="text-[0.5rem] italic text-ink/70 sm:text-[0.6rem]">({String(i + 1).padStart(2, "0")})</span>
          <span className="text-[0.63rem] italic tracking-tight text-ink sm:text-[0.78rem] md:text-[0.96rem]">{role}</span>
        </motion.li>
      ))}
    </ol>
  );
}
