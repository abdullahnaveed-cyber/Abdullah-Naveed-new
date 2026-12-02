// Events contain a fixed name only, never form content, identifiers or contact information.
export type SiteEvent='book_call_click'|'view_course'|'course_enquiry'|'generate_lead'|'whatsapp_click'|'download_cv'|'guide_request'|'event_invitation'|'view_case_study'|'view_article'|'newsletter_signup'|'appointment_requested'|'enrollment_requested';
export function trackEvent(name:SiteEvent){if(typeof window==='undefined'||window.location.pathname.startsWith('/admin'))return;window.dispatchEvent(new CustomEvent('site-tracking-event',{detail:name}));}
