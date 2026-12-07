// Only collections whose public readers enforce private/hidden restoration semantics.
// Testimonials (consent-linked), personal work and CV records remain excluded.
export const recoveryCollections = ['posts', 'activities', 'affiliations', 'faqs', 'seoFaqs', 'services', 'problems', 'courses'] as const;
export type RecoveryCollection = typeof recoveryCollections[number];
export const recoverable = (key: unknown): key is RecoveryCollection => recoveryCollections.some(k => k === key);
export const recoveryId = (id: unknown): id is string => typeof id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(id);
export function draftRestoration(key: RecoveryCollection, data: Record<string, unknown>) {
  switch (key) {
    case 'posts': return {...data, published: false};
    case 'activities': return {...data, published: false, featured: false, includeInCv: false};
    case 'affiliations': return {...data, hidden: true};
    case 'faqs': return {...data, showHome: false, showConsulting: false, showTraining: false};
    case 'seoFaqs': return {...data};
    case 'services': return {...data, publishDetail: false, showConsulting: false, showWorkWithMe: false, noindex: true};
    case 'problems': return {...data, forBusiness: false, forStudents: false};
    case 'courses': return {...data, hidden:true,published:false,visible:false,admissionOpen:false};
  }
}
