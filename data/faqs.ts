export type Faq = { q: string; a: string; home?: boolean; consulting?: boolean; training?: boolean };
// Static fallback, used only while the Firestore "faqs" collection is empty.
// home / consulting / training choose which page shows each question.
export const faqs: Faq[] = [
  { q: "What does a brand strategy and AI marketing consultant do?", a: "I help you decide who your brand is for and how it should sound, then set up AI-assisted marketing so the work runs faster and you can measure the results.", home: true, consulting: true },
  { q: "Who is consulting for?", a: "Business owners and teams who want a clearer brand and a marketing plan that uses AI where it saves time.", home: true, consulting: true },
  { q: "Which courses do you teach?", a: "Graphic Designing with AI, Digital Marketing, E-Commerce with AI and Video Animation. The training page lists current details.", home: true, training: true },
  { q: "Where do you teach?", a: "I train at TNS Trainings in Karachi and lead a team at SMIT (Saylani Mass IT Training).", home: true, training: true },
  { q: "What is the difference between consulting and hiring your agency?", a: "Consulting gives you strategy and a plan that your team runs. Agency work means a team carries out the work for you.", home: true, consulting: true },
  { q: "How do I get started?", a: "Use the Book Free Call button on this page and tell me what you want to achieve.", home: true, consulting: true, training: true },
];
