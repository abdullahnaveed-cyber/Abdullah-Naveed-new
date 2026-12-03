// Home page content. Edit text here; components read from this file.
export const about = { lead: "", rest: "" };

// Add exactly four real numbers when you have them. Empty = a marked empty state is shown.
export const stats: { value: string; label: string }[] = [];

export const currentOrgs: string[] = [];
export const pastOrgs: string[] = [];

export type ProblemIcon = "target" | "layers" | "trending" | "clock" | "palette" | "rocket" | "search" | "book";
export const problems: Record<"business" | "students", { icon: ProblemIcon; title: string; text: string }[]> = { business: [], students: [] };

// Framework name goes here once you choose one; null hides it.
export const method = {
  name: null as string | null,
  steps: [] as { title: string; text: string }[],
};
