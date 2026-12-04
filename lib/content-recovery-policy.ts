// Only collections with verified private/hidden restoration semantics belong here.
// Exclude testimonials (consent-linked), courses/work (always public), and CV records.
export const recoveryCollections = ['posts', 'activities', 'affiliations', 'faqs', 'seoFaqs', 'services', 'problems'] as const;
export type RecoveryCollection = typeof recoveryCollections[number];
export const recoverable = (key: unknown): key is RecoveryCollection => recoveryCollections.some(k => k === key);
export const recoveryId = (id: unknown): id is string => typeof id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(id);
export function draftRestoration(key: RecoveryCollection, data: Record<string, unknown>) {
  switch (key) {
    case 'posts': return {...data, published: false};
    case 'activities': return {...data, published: false, featured: false, includeInCv: false};
    case 'affiliations': return {...data, hidden: true};
    case 'faqs': return {...data, showHome: false, showConsulting: false, showTraining: false};
    case 'seoFaqs': return {...data}; // Existing SEO FAQ library is a private admin preview.
    case 'services': return {...data, publishDetail: false, showConsulting: false, showWorkWithMe: false, noindex: true};
    case 'problems': return {...data, forBusiness: false, forStudents: false};
  }
}
