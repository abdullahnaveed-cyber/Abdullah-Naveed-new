// Home page content. Edit text here; components read from this file.
export const about = {
  lead: "I'm a brand strategy and AI marketing consultant and e-commerce trainer based in Karachi. I run Graphon Technology, co-founded ASWA Digital, and teach at TNS Trainings and SMIT,",
  rest: " helping business owners build clearer brands and helping students learn skills they can use at work.",
};

// Add exactly four real numbers when you have them. Empty = a marked empty state is shown.
export const stats: { value: string; label: string }[] = [];

export const currentOrgs = ["ASWA Digital", "Graphon Technology", "TNS Trainings", "SMIT"];
export const pastOrgs = ["NexSkill"];

export type ProblemIcon = "target" | "layers" | "trending" | "clock" | "palette" | "rocket" | "search" | "book";

export type ProblemDefault = {
  title: string;
  text: string;
  iconUrl?: string;   // custom icon: image path or URL (preferred when set)
  icon?: ProblemIcon; // old built-in icon, used only if iconUrl is empty
};

export const problems: Record<"business" | "students", ProblemDefault[]> = {
  business: [
    { icon: "palette", iconUrl: "", title: "Your brand feels inconsistent", text: "Your message changes from channel to channel, so people don't remember you." },
    { icon: "search", iconUrl: "", title: "Marketing without a plan", text: "You post and run ads but can't tell what brings in customers." },
    { icon: "layers", iconUrl: "", title: "AI feels like noise", text: "You know AI can save time but not where it fits in your marketing." },
    { icon: "trending", iconUrl: "", title: "Sales have stalled", text: "Visitors arrive, but too few turn into orders." },
  ],
  students: [
    { icon: "book", iconUrl: "", title: "Tutorials, but no skill", text: "You watch lessons and still can't finish a real project." },
    { icon: "target", iconUrl: "", title: "Unsure where to start", text: "Design, marketing, e-commerce or video: it's hard to pick one." },
    { icon: "clock", iconUrl: "", title: "Tools change fast", text: "New AI tools appear weekly and it's hard to keep up." },
    { icon: "rocket", iconUrl: "", title: "Nothing to show yet", text: "You need practical work you can put in front of employers or clients." },
  ],
};

// Framework name goes here once you choose one; null hides it.
export const method = {
  name: null as string | null,
  steps: [
    { title: "Strategy", text: "Get clear on who you serve, what you offer and how you stand apart." },
    { title: "AI Systems", text: "Set up AI-assisted workflows for content, ads and follow-up so work runs faster." },
    { title: "Growth", text: "Measure what works, fix what doesn't and scale the channels that pay off." },
  ],
};
