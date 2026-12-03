export type Faq = { q: string; a: string; home?: boolean; consulting?: boolean; training?: boolean };
// No bundled records; use the admin to create content.
// home / consulting / training choose which page shows each question.
export const faqs: Faq[] = [];
