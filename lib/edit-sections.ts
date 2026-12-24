import { COPY_GROUPS } from "./site-copy";

// Sections shown in the on-site editor. Keys match Site settings.
export type EditSection = { id: string; title: string; help: string; keys: string[]; page?: string; manage?: { label: string; href: string }[] };

const existing: EditSection[] = [
  { id: "hero", title: "Hero (top of home page)", help: "Photo, name, greeting, the line under the name, the roles and the faded name behind the photo.", keys: ["heroImage", "heroImageAlt", "heroName", "heroGreeting", "heroZoom", "heroPosX", "heroPosY", "valueStatement", "heroRoles", "heroBgColor", "heroBgOpacity"] },
  { id: "paths", title: "Three cards under the hero", help: "The cards that ask what brings the visitor here.", keys: ["path1Title", "path1Hint", "path2Title", "path2Hint", "path3Title", "path3Hint"] },
  { id: "about", title: "About (home page)", help: "The big paragraph under the hero.", keys: ["aboutLead", "aboutRest"] },
  { id: "numbers", title: "Numbers", help: "Up to four numbers. Leave a pair empty to hide it.", keys: ["stat1Value", "stat1Label", "stat2Value", "stat2Label", "stat3Value", "stat3Label", "stat4Value", "stat4Label"] },
  { id: "guide", title: "Email signup box", help: "The guide sign-up box near the bottom of the home page.", keys: ["guideSpacing"] },
  { id: "contact", title: "Contact and social", help: "Shown in the footer and on the contact page.", keys: ["email", "phone", "whatsapp", "instagram", "linkedin", "youtube", "facebook", "contactMapAddress", "contactMapEmbed"] },
  { id: "brand", title: "Logo, font and colours", help: "Used across the whole site.", keys: ["logoImage", "logoHeight", "footerLogoImage", "footerLogoHeight", "faviconImage", "fontChoice", "colorBrand", "colorBrandDark", "colorNavy", "colorInk", "colorPage"] },
  { id: "consulting", title: "Consulting page", help: "Legacy heading and intro overrides. Clear them to use the Strategic advisory content fields; clear optional advisory copy to hide it.", keys: ["consultingTitle", "consultingIntro"] },
  { id: "training", title: "Training page", help: "Heading and intro at the top of the page.", keys: ["trainingTitle", "trainingIntro"] },
  { id: "work", title: "Work With Me page", help: "Heading and intro at the top of the page.", keys: ["workTitle", "workIntro"] },
  { id: "story", title: "About page: My story", help: "A photo and the story text.", keys: ["storyImage", "storyText"] },
  { id: "spacing", title: "Margins and padding", help: "Space around sections, side space and page width. The first two apply to the home page only; the rest apply to every page.", keys: ["sectionPad", "sectionGap", "sectionScale", "gapScale", "pageWidth", "sideSpaceMobile", "sideSpaceDesktop"] },
  { id: "seo", title: "Search and sharing", help: "Title and description shown on Google for the home page.", keys: ["seoTitle", "seoDescription"] },
  { id: "problems", title: "Feeling stuck? (home page)", help: "Edit the heading, tab names and buttons here. Manage live card titles, descriptions, icons, audience and order in Admin > Content > Problem cards (/admin/content/problems). The legacy card text fields below are used only when no saved Problem cards are available.", keys: ["problemsHeading", "problemsTabBusiness", "problemsTabStudents", "problemsCtaBusiness", "problemsCtaStudents", "biz1Title", "biz1Text", "biz2Title", "biz2Text", "biz3Title", "biz3Text", "biz4Title", "biz4Text", "stu1Title", "stu1Text", "stu2Title", "stu2Text", "stu3Title", "stu3Text", "stu4Title", "stu4Text"] },
  { id: "workCourses", title: "Work and courses (home page)", help: "The headings and button of the two sections: client work and courses.", keys: ["workHeading", "coursesHeading", "coursesCta"] },
  { id: "faq", title: "FAQ (home page)", help: "Heading, the line under it and the button. The questions themselves are edited in the FAQ list in the admin.", keys: ["faqHeading", "faqSubheading", "faqCta"] },
  { id: "method", title: "How I work", help: "Your three steps, each with an optional image.", keys: ["methodName", "step1Title", "step1Text", "step1Image", "step2Title", "step2Text", "step2Image", "step3Title", "step3Text", "step3Image"] },
];

export const EDIT_PAGES = [
  { id: "home", label: "Home", path: "/" },
  { id: "about", label: "About", path: "/about" },
  { id: "consulting", label: "Consulting", path: "/consulting" },
  { id: "training", label: "Training", path: "/training" },
  { id: "activities", label: "Events & Activities", path: "/activities" },
  { id: "work", label: "Work with me", path: "/work-with-me" },
  { id: "blog", label: "Blog", path: "/blog" },
  { id: "contact", label: "Contact", path: "/contact" },
  { id: "cv", label: "CV", path: "/cv" },
  { id: "faq", label: "SEO FAQs", path: "/faq" },
  { id: "books", label: "Books", path: "/books" },
  { id: "resources", label: "Free Resources", path: "/resources" },
  { id: "apply", label: "Apply / Admission", path: "/apply" },
  { id: "testimonials", label: "Testimonials", path: "/testimonials" },
  { id: "newsletter", label: "Newsletter", path: "/newsletter" },
  { id: "profit", label: "Profit Calculator", path: "/profit-calculator" },
  { id: "portfolio", label: "Student Portfolio", path: "/student-portfolio" },
  { id: "privacy", label: "Privacy Policy", path: "/privacy" },
  { id: "terms", label: "Terms of Use", path: "/terms" },
  { id: "global", label: "Whole site", path: "/" },
] as const;
const originalPages: Record<string, string> = { hero: "home", paths: "home", about: "home", numbers: "home", method: "home", guide: "home", problems: "home", workCourses: "home", faq: "home", story: "about", consulting: "consulting", training: "training", work: "work", contact: "contact", brand: "global", spacing: "global", seo: "global" };
const collections: Record<string, { label: string; href: string }[]> = {
  home: [{label:"Homepage order / visibility",href:"/admin/home"}, ...records("affiliations","problems","work","courses","services","testimonials","activities","posts","faqs")],
  about: [...records("roles","education","expertise","certifications","achievements","skills"), {label:"CV Manager / professional statement",href:"/admin/cv"}],
  consulting: records("services","testimonials","faqs"),
  training: records("courses","problems","activities","testimonials","faqs"),
  activities: records("activities","activityPhotos"),
  work: records("work","services","testimonials"),
  blog: records("posts"),
  contact: [{label:"Contact leads",href:"/admin/leads"},{label:"Booking and integrations",href:"/admin/integrations"}],
  cv: [{label:"CV Manager",href:"/admin/cv"},...records("roles","education","certifications","expertise","achievements","skills","work")],
  faq: records("faqs","seoFaqs"),
  books: [{label:"Books, readers & payments",href:"/admin/books"}],
  resources: [{label:"Free resources",href:"/admin/resources"}],
  apply: [{label:"Applications (Leads)",href:"/admin/leads"}, ...records("courses")],
  testimonials: records("testimonials"),
  newsletter: [{label:"Newsletter & subscribers",href:"/admin/marketing"}],
  profit: [{label:"Profit Calculator setup",href:"/admin/profit-calculator"}],
  portfolio: [{label:"Student projects",href:"/admin/student-portfolio"}],
  privacy: [{label:"Privacy page editor",href:"/admin/pages?edit=privacy"}],
  terms: [{label:"Terms page editor",href:"/admin/pages?edit=terms"}],
  global: [{label:"Page visibility",href:"/admin/content/pages"},{label:"Full site settings",href:"/admin/settings"}],
};
function records(...ids: string[]) { const names: Record<string,string> = { roles:"Experience",activityPhotos:"Activity galleries",seoFaqs:"SEO FAQs / bulk upload",posts:"Blog posts",work:"Selected work / case studies",faqs:"FAQs",problems:"Problem cards",affiliations:"Professional affiliations" };return ids.map(id=>({label:names[id] || id.charAt(0).toUpperCase()+id.slice(1),href:`/admin/content/${id}`})); }
const allSections: EditSection[] = [
  ...existing.map(s => ({ ...s, page: originalPages[s.id] || "global" })),
  ...COPY_GROUPS.map(s => ({ id: s.id, title: s.title, page: s.page, help: "Edit the visible text and labels for this section. Save to update the website.", keys: [...s.keys] })),
  { id: "about-shared", page: "about", title: "Profile introduction and statistics", help: "Shared homepage profile and statistics. The work title and introduction are also used in the About final CTA.", keys: ["heroName", "heroImage", "aboutLead", "aboutRest", "workTitle", "workIntro", "stat1Value", "stat1Label", "stat2Value", "stat2Label", "stat3Value", "stat3Label", "stat4Value", "stat4Label"] },
  { id: "training-testimonials-shared", page: "training", title: "Student testimonials heading and labels", help: "Shared with the homepage testimonials carousel.", keys: ["copy_home_testimonials_testimonials", "copy_home_testimonials_what_people_say_about_me", "copy_home_testimonials_student"], manage: records("testimonials") },
  { id: "faq-shared", page: "faq", title: "FAQ page heading and introduction", help: "Shared FAQ labels; manage questions in the content module.", keys: ["faqHeading", "faqSubheading", "faqCta"] },
  { id: "books-page", page: "books", title: "Books page: heading, points, steps & FAQs", help: "Edit the Books page hero, gold points (one per line), the 3 steps and the FAQ questions/answers. Books themselves are managed in Admin > Books & readers.", keys: ["booksEyebrow","booksTitle","booksIntro","booksPoints","booksStep1Title","booksStep1Text","booksStep2Title","booksStep2Text","booksStep3Title","booksStep3Text","booksFaqEyebrow","booksFaqHeading","booksFaqIntro","booksFaq1Q","booksFaq1A","booksFaq2Q","booksFaq2A","booksFaq3Q","booksFaq3A","booksFaq4Q","booksFaq4A"], manage: [{label:"Books, readers & payments",href:"/admin/books"}] },
  { id: "reader-login", page: "books", title: "Reader login page text", help: "Heading, intro and help text on /books/login.", keys: ["readerLoginEyebrow","readerLoginTitle","readerLoginIntro","readerLoginHelp"] },
  { id: "resources-page", page: "resources", title: "Resources page: heading & empty state", help: "Edit the Resources page heading/intro and the coming-soon text. Resources themselves are managed in Admin > Free resources.", keys: ["resourcesEyebrow","resourcesTitle","resourcesIntro","resourcesEmptyTitle","resourcesEmptyText"], manage: [{label:"Free resources",href:"/admin/resources"}] },
  { id: "apply-page", page: "apply", title: "Apply / Admission page: heading, steps & FAQs", help: "Edit the Apply page heading, intro, steps (one per line), help text and FAQs. Applications arrive in Admin > Leads.", keys: ["applyEyebrow","applyTitle","applyIntro","applySteps","applyHelpText","applyFaqEyebrow","applyFaqHeading","applyFaqIntro","applyFaq1Q","applyFaq1A","applyFaq2Q","applyFaq2A","applyFaq3Q","applyFaq3A"], manage: [{label:"Applications (Leads)",href:"/admin/leads"}] },
  { id: "testimonials-page", page: "testimonials", title: "Testimonials page: heading & intro", help: "Edit the feedback page heading. Testimonials themselves: Admin > Content > Testimonials.", keys: ["testimonialsEyebrow","testimonialsTitle","testimonialsIntro"], manage: records("testimonials") },
  { id: "newsletter-page", page: "newsletter", title: "Newsletter page: heading & intro", help: "Edit the newsletter page heading/intro. Subscribers: Admin > Marketing.", keys: ["newsletterTitle","newsletterIntro"], manage: [{label:"Newsletter & subscribers",href:"/admin/marketing"}] },
  { id: "profit-page", page: "profit", title: "Profit Calculator: heading & intro", help: "Edit the tool page heading/intro. Calculator setup: Admin > Profit Calculator.", keys: ["profitEyebrow","profitTitle","profitIntro"], manage: [{label:"Profit Calculator setup",href:"/admin/profit-calculator"}] },
  { id: "portfolio-page", page: "portfolio", title: "Student Portfolio: heading & intro", help: "Edit the portfolio heading/intro. Projects are managed in their content module.", keys: ["portfolioEyebrow","portfolioTitle","portfolioIntro"] },
  { id: "privacy-page", page: "privacy", title: "Privacy Policy text", help: "Full privacy text. Managed version: Admin > Pages > Privacy Policy.", keys: ["privacyText"], manage: [{label:"Privacy page editor",href:"/admin/pages?edit=privacy"}] },
  { id: "terms-page", page: "terms", title: "Terms of Use text", help: "Full terms text. Managed version: Admin > Pages > Terms of Use.", keys: ["termsText"], manage: [{label:"Terms page editor",href:"/admin/pages?edit=terms"}] },
  ...Object.entries(collections).map(([page, manage]) => ({ id: `records-${page}`, page, title: "Manage content & records", help: "Add, edit, remove and reorder database records in their existing admin module.", keys: [], manage })),
];
// Combine legacy settings and new copy for the same visible section. Preserve IDs used by the existing preview.
const mergeInto: Record<string, string> = {
  "copy-home-paths": "paths", "copy-home-about": "about", "copy-home-method": "method", "copy-home-guide": "guide", "copy-home-courses": "workCourses",
  "copy-about-story": "story", "copy-consulting-consulting": "consulting", "copy-training-training": "training", "copy-work-work": "work", "copy-contact-contact": "contact",
};
const byId = new Map(allSections.map(s => [s.id, s]));
for (const [source, target] of Object.entries(mergeInto)) {
  const a = byId.get(source), b = byId.get(target);
  if (a && b) { b.keys = [...new Set([...b.keys, ...a.keys])]; byId.delete(source); }
}
// Contextual links open the existing validated record editors instead of copying database data.
const sectionRecords: Record<string, string[]> = {
  "problems": ["problems"], "workCourses": ["courses", "work"], "faq": ["faqs"], "copy-home-affiliations": ["affiliations"], "copy-home-work": ["work", "services"], "copy-home-testimonials": ["testimonials"], "copy-home-activities": ["activities"], "copy-home-insights": ["posts"],
  "copy-about-current": ["roles"], "copy-about-past": ["roles"], "copy-about-expertise": ["expertise"], "copy-about-education": ["education"], "copy-about-certifications": ["certifications"], "copy-about-achievements": ["achievements"], "copy-about-skills": ["skills"],
  "copy-consulting-advisory": ["services"], "copy-consulting-client-feedback": ["testimonials"], "copy-consulting-faq": ["faqs"],
  "copy-training-courses": ["courses"], "copy-training-course-card": ["courses"], "copy-training-detail-template": ["courses"], "copy-training-learning-challenges": ["problems"], "copy-training-training-activities": ["activities"], "copy-training-faq": ["faqs"],
  "copy-activities-activity-archive": ["activities"], "copy-activities-activity-title": ["activities"], "copy-activities-activity-details": ["activities"], "copy-activities-activity-gallery": ["activities", "activityPhotos"],
  "copy-work-services": ["services"], "copy-work-detail-template": ["work"], "copy-work-client-feedback": ["testimonials"], "copy-blog-articles": ["posts"], "copy-blog-detail-template": ["posts"], "faq-shared": ["seoFaqs", "faqs"],
};
// Keep obsolete settings in storage and imports, but not in active consulting editor controls.
export const RETIRED_CONSULTING_COPY_KEYS: ReadonlySet<string> = new Set([
  "copy_consulting_advisory_fit",
  "copy_consulting_advisory_fit1_text",
  "copy_consulting_advisory_fit1_title",
  "copy_consulting_advisory_fit2_text",
  "copy_consulting_advisory_fit2_title",
  "copy_consulting_advisory_fit_intro",
  "copy_consulting_advisory_fit_link",
  "copy_consulting_chapters_approach",
  "copy_consulting_chapters_challenges",
  "copy_consulting_chapters_selected_work",
  "copy_consulting_chapters_services",
  "copy_consulting_consulting_clarity_first",
  "copy_consulting_consulting_cta_a_free_call_is_the_easiest_way_to_see_if_we_re_a_fit",
  "copy_consulting_consulting_cta_let_s_talk_about_your_business",
  "copy_consulting_consulting_cta_ready_to_talk_it_through",
  "copy_consulting_consulting_explore_services",
  "copy_consulting_consulting_fit_choose_the_kind_of_support_your_business_needs",
  "copy_consulting_consulting_fit_consulting",
  "copy_consulting_consulting_fit_explore_agency_work",
  "copy_consulting_consulting_fit_find_the_right_fit",
  "copy_consulting_consulting_fit_for_businesses_that_need_a_team_to_carry_out_brand_mar",
  "copy_consulting_consulting_fit_guidance_or_execution",
  "copy_consulting_consulting_fit_strategy_and_a_practical_plan_that_you_and_your_team_c",
  "copy_consulting_consulting_fit_work_with_me_or_my_agency",
  "copy_consulting_consulting_for_business_owners_and_teams_looking_for_a_clearer_di",
  "copy_consulting_consulting_from_direction_to_action",
  "copy_consulting_consulting_growth_with_purpose",
  "copy_consulting_consulting_strategy_systems_growth",
  "copy_consulting_consulting_the_consulting_approach",
  "copy_consulting_consulting_the_process",
  "copy_consulting_hero_and_navigation_book_free_call",
  "copy_consulting_problems_problems_i_help_with",
  "copy_consulting_problems_recognize_a_challenge_in_your_own_business_a_conversat",
  "copy_consulting_problems_where_to_begin",
  "copy_consulting_process_a_structured_approach_to_working_through_your_business",
  "copy_consulting_process_the_process",
  "copy_consulting_selected_work_portfolio",
  "copy_consulting_selected_work_selected_work_case_studies",
  "copy_consulting_selected_work_view_all_projects",
  "copy_consulting_services_areas_of_focus",
  "copy_consulting_services_consulting_services",
  "copy_consulting_services_explore_the_areas_where_i_can_help_your_business_find_"
]);
export const editSections = [...byId.values()].map(s => ({...s, keys: s.keys.filter(k => !RETIRED_CONSULTING_COPY_KEYS.has(k)), ...(sectionRecords[s.id] ? { manage: records(...sectionRecords[s.id]) } : {}) })).filter(s => s.page !== "consulting" || s.keys.length > 0 || s.id === "records-consulting");
export function editorPageForPath(path: string): string { return EDIT_PAGES.find(p => p.id !== "home" && p.id !== "global" && (path === p.path || path.startsWith(p.path + "/")))?.id || "home"; }
