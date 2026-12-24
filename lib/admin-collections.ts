import { SERVICE_SLUG } from "./service-path";
import { videoLayouts, videoShapes } from "./testimonial-video";
import type { DatePrecision } from "./admin-dates";
import { iconCollections, manualIconOptions } from "./smart-icons";
export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "longtext" | "number" | "date" | "checkbox" | "image" | "select";
  required?: boolean;
  max?: number;
  pattern?: RegExp;
  patternMessage?: string;
  readonlyOnEdit?: boolean;
  maxImageChars?: number;
  help?: string;
  options?: string[];
  datePicker?: DatePrecision;
  allowDateRange?: boolean;
  presentAsEmpty?: boolean;
};
export type CollectionConfig = {
  label: string;
  singular: string;
  idField?: string;
  fields: Field[];
  listLabel: (d: Record<string, unknown>) => string;
  listMeta?: (d: Record<string, unknown>) => string;
};

const order: Field = { name: "order", label: "Order (lower shows first)", type: "number" };
const s = (v: unknown) => (typeof v === "string" ? v : "");

export const collections: Record<string, CollectionConfig> = {
  posts: {
    label: "Blog posts", singular: "post", idField: "slug",
    listLabel: (d) => s(d.title),
    listMeta: (d) => `${s(d.date)} · /blog/${s(d.slug)}`,
    fields: [
      { name: "slug", label: "Slug (web address)", type: "text", required: true, max: 80, pattern: /^[a-z0-9-]+$/, patternMessage: "Slug can only use lowercase letters, numbers and hyphens.", readonlyOnEdit: true, help: "Example: ai-marketing-basics. Can't be changed later." },
      { name: "title", label: "Title", type: "text", required: true, max: 140 },
      { name: "description", label: "Short description", type: "textarea", required: true, max: 300, help: "Shown in the blog list and article. Search engine listing can be set separately below." },
      { name: "category", label: "Category", type: "text", required: true, max: 40 },
      { name: "date", label: "Date", type: "date", required: true },
      { name: "content", label: "Article", type: "longtext", required: true, max: 50000, help: "Write in Markdown. Use ## for headings, - for bullet points." },
      { name: "image", label: "Article cover — blog and homepage (optional)", type: "image", maxImageChars: 350000 },
      { name: "published", label: "Published (untick to keep as a draft)", type: "checkbox" },
    ],
  },
  courses: {
    label: "Courses", singular: "course",
    listLabel: (d) => s(d.title), listMeta: (d) => [s(d.duration), s(d.summary)].filter(Boolean).join(" · "),
    fields: [
      { name: "title", label: "Course name", type: "text", required: true, max: 100 },
      { name: "slug", label: "Course web address", type: "text", max: 120, pattern: /^[a-z0-9-]+$/, patternMessage: "Use lowercase letters, numbers and hyphens only.", help: "Leave empty to generate from the course name. Changing it later changes the course link." },
      { name: "summary", label: "Short description", type: "textarea", required: true, max: 1000, help: "Keep this to one or two lines for the course card." },
      { name: "duration", label: "Duration (optional)", type: "text", max: 40, help: "For example: 4 months" },
      { name: "overview", label: "Course overview (optional)", type: "textarea", max: 2500, help: "A short description for the course details page." },
      { name: "audience", label: "Who this course is for (optional)", type: "textarea", max: 500 },
      { name: "outcomes", label: "Learning outcomes (one per line, optional)", type: "textarea", max: 2000, help: "Describe broad outcomes rather than a detailed syllabus." },
      { name: "delivery", label: "Class format (optional)", type: "text", max: 120, help: "For example: Online, on campus, or both." },
      { name: "topics", label: "Topics (optional, kept private)", type: "textarea", max: 2000, help: "Kept in your admin data; not displayed on the course pages." },
      { name: "image", label: "Course image (optional)", type: "image", help: "JPG, PNG or WebP. Large pictures are shrunk automatically." },
      { name: "admissionOpen", label: "Admission open", type: "checkbox", help: "Shows an Admission Open badge on the course card." },
      { name: "feePkr", label: "Course fee (PKR, leave empty to show 'ask on enquiry')", type: "number" },
      { name: "discountedFeePkr", label: "Discounted fee (PKR, optional)", type: "number" },
      { name: "nextBatch", label: "Next batch start date", type: "date" },
      { name: "batchDays", label: "Batch days (e.g. Mon, Wed, Fri)", type: "text", max: 80 },
      { name: "batchTimings", label: "Batch timings (e.g. 7:00-9:00 PM PKT)", type: "text", max: 80 },
      { name: "mode", label: "Mode", type: "select", options: ["", "Online", "In-person", "Hybrid"] },
      { name: "seatsTotal", label: "Total seats (optional)", type: "number" },
      { name: "seatsFilled", label: "Seats filled (optional)", type: "number" },
      { name: "syllabusUrl", label: "Syllabus PDF link (optional, public download)", type: "text", max: 500, pattern: /^https:\/\//, help: "Upload the syllabus in Admin > Resources or paste a public PDF link." },
      { name: "syllabusText", label: "Syllabus outline (optional, shown on course page)", type: "textarea", max: 4000 },
    ],
  },
  affiliations: {
    label: "Professional affiliations", singular: "organization",
    listLabel: (d) => s(d.name), listMeta: (d) => `${s(d.status) === "past" ? "Previously" : "Currently"}${d.hidden ? " · Hidden" : ""}`,
    fields: [
      { name: "name", label: "Organization name", type: "text", required: true, max: 120 },
      { name: "status", label: "Association", type: "select", options: ["current", "past"], required: true },
      { name: "logo", label: "Organization logo", type: "image", maxImageChars: 200000, help: "Transparent PNG or WebP recommended. Logos retain their original colors." },
      { name: "href", label: "Official website (optional)", type: "text", max: 500, pattern: /^https:\/\// },
      { name: "hidden", label: "Hide from homepage", type: "checkbox" },
      order,
    ],
  },
  testimonials: {
    label: "Testimonials", singular: "testimonial",
    listLabel: (d) => s(d.name), listMeta: (d) => s(d.quote).slice(0, 120),
    fields: [
      { name: "quote", label: "What they said (optional for video testimonials)", type: "textarea", max: 800, help: "Enter real feedback or provide a video link, with permission." },
      { name: "name", label: "Name", type: "text", required: true, max: 80 },
      { name: "role", label: "Role or course", type: "text", max: 80 },
      { name: "audience", label: "Who wrote it", type: "select", options: ["client", "student"], help: "Shown under the matching tab on the home page." },
      { name: "showConsulting", label: "Show on Consulting page", type: "checkbox", help: "Select only for client feedback specifically about consulting. Other testimonial displays are unchanged." },
      { name: "rating", label: "Rating (optional)", type: "select", options: ["Not rated", "1", "2", "3", "4", "5"], help: "Only select the rating actually provided by the reviewer. Not rated hides the stars." },
      { name: "image", label: "Portrait (optional)", type: "image", maxImageChars: 200000, help: "Use a photograph with permission." },
      { name: "videoUrl", label: "Video testimonial URL (optional)", type: "text", max: 500, pattern: /^https:\/\//, help: "Public HTTPS MP4/WebM, YouTube or Vimeo link. Other HTTPS links open externally." },
      { name: "videoLayout", label: "Video display size", type: "select", options: [...videoLayouts], help: "Square keeps the card consistent without cropping. Adapt uses the selected or detected video ratio." },
      { name: "videoShape", label: "Video orientation (Adapt mode)", type: "select", options: [...videoShapes], help: "Automatic detects direct video dimensions after loading. For embedded YouTube/Vimeo, select the actual orientation if not landscape." },
      { name: "videoPoster", label: "Video thumbnail (optional)", type: "image", maxImageChars: 350000, help: "A square cover image works best for a consistent testimonial grid. The full image is shown without cropping." },
      { name: "hidden", label: "Hide from website", type: "checkbox" },
      order,
    ],
  },
  work: {
    label: "Selected work", singular: "project",
    listLabel: (d) => s(d.title), listMeta: (d) => s(d.client),
    fields: [
      { name: "title", label: "Project title", type: "text", required: true, max: 120 },
      { name: "client", label: "Client", type: "text", required: true, max: 120 },
      { name: "summary", label: "Summary", type: "textarea", required: true, max: 400 },
      { name: "image", label: "Project image (optional)", type: "image", help: "JPG, PNG or WebP. Large pictures are shrunk automatically." },
      { name: "href", label: "Project website (optional)", type: "text", max: 300, pattern: /^(https?:\/\/|\/(?!\/))/, patternMessage: "Link must start with https:// or /" },
      { name: "category", label: "Project category (optional)", type: "text", max: 80 },
      { name: "challenge", label: "Challenge", type: "longtext", max: 5000 },
      { name: "strategy", label: "Strategy", type: "longtext", max: 5000 },
      { name: "execution", label: "Execution", type: "longtext", max: 5000 },
      { name: "results", label: "Results (verified only)", type: "longtext", max: 5000, help: "Leave empty when results are not available. Never invent metrics." },
      { name: "hideOnHome", label: "Exclude from homepage preview", type: "checkbox" },
      order,
    ],
  },
  faqs: {
    label: "FAQs", singular: "question",
    listLabel: (d) => s(d.q),
    listMeta: (d) => `Shows on: ${[d.showHome && "Home", d.showConsulting && "Consulting", d.showTraining && "Training"].filter(Boolean).join(", ") || "nowhere"}`,
    fields: [
      { name: "q", label: "Question", type: "text", required: true, max: 200 },
      { name: "a", label: "Answer", type: "textarea", required: true, max: 800 },
      { name: "showHome", label: "Show on the home page", type: "checkbox" },
      { name: "showConsulting", label: "Show on the Consulting page", type: "checkbox" },
      { name: "showTraining", label: "Show on the Training page", type: "checkbox" },
      order,
    ],
  },
  seoFaqs: {
    label: "SEO FAQs", singular: "SEO question",
    listLabel: (d) => s(d.q),
    listMeta: () => "Private admin preview · /faq",
    fields: [
      { name: "q", label: "Question", type: "text", required: true, max: 200 },
      { name: "a", label: "Answer", type: "textarea", required: true, max: 800 },
      order,
    ],
  },
  services: {
    label: "Services", singular: "service",
    listLabel: (d) => s(d.title), listMeta: (d) => s(d.text).slice(0, 120),
    fields: [
      { name: "title", label: "Service name", type: "text", required: true, max: 120 },
      { name: "text", label: "Description", type: "textarea", required: true, max: 400 },
      { name: "slug", label: "Service URL handle (optional)", type: "text", max: 60, pattern: SERVICE_SLUG, help: "Use lowercase words separated by hyphens. A stable record ID is appended to prevent URL collisions. Old handles redirect to the current page." },
      { name: "overview", label: "Full service overview (optional)", type: "longtext", max: 12000 },
      { name: "audience", label: "Who this service is for (optional)", type: "textarea", max: 2000 },
      { name: "deliverables", label: "Deliverables (one per line, optional)", type: "textarea", max: 4000 },
      { name: "process", label: "How we work (optional)", type: "longtext", max: 6000 },
      { name: "expertInsight", label: "Public expert insight (optional)", type: "longtext", max: 4000, help: "Your own professional perspective. Visible on the published service page." },
      { name: "keyTakeaways", label: "Public key takeaways (one per line)", type: "textarea", max: 3000 },
      { name: "serviceReferences", label: "Public supporting references (one HTTPS URL per line)", type: "textarea", max: 4000 },
      { name: "serviceAnswers", label: "Public service questions and answers (optional)", type: "longtext", max: 20000, help: "Question on the first line, answer on the next line. Leave a blank line between pairs. These answers are public after publishing, not linked to the private FAQ library." },
      { name: "image", label: "Service cover (optional)", type: "image", maxImageChars: 300000 },
      { name: "imageAlt", label: "Cover image alternative text", type: "text", max: 200 },
      { name: "publishDetail", label: "Publish standalone service page", type: "checkbox" },
      { name: "noindex", label: "Keep standalone page out of search results (noindex)", type: "checkbox" },
      { name: "showConsulting", label: "Show on the Consulting page", type: "checkbox" },
      { name: "showWorkWithMe", label: "Show on the Work With Me page", type: "checkbox" },
      { name: "featuredOnHome", label: "Feature on the homepage (up to 4 shown)", type: "checkbox" },
      order,
    ],
  },
  batches: {
    label: "Batches", singular: "batch",
    listLabel: (d) => s(d.course), listMeta: (d) => [s(d.start), s(d.notes)].filter(Boolean).join(" · "),
    fields: [
      { name: "course", label: "Course", type: "text", required: true, max: 100 },
      { name: "start", label: "Start date", type: "text", datePicker: "day", required: true, max: 60, help: "For example: 5 January 2027" },
      { name: "notes", label: "Notes (optional)", type: "textarea", max: 300 },
      order,
    ],
  },
  problems: {
  label: "Problem cards", singular: "problem card",
  listLabel: (d) => s(d.title),
  listMeta: (d) => `Shows for: ${[d.forBusiness && "Businesses", d.forStudents && "Students"].filter(Boolean).join(", ") || "nobody"}${s(d.iconUrl) ? " · custom icon" : ""}`,
  fields: [
    { name: "title", label: "Title", type: "text", required: true, max: 120 },
    { name: "text", label: "Description", type: "textarea", required: true, max: 300 },
    { name: "iconUrl", label: "Custom icon (optional)", type: "image", help: "Upload your own icon. Square PNG or WebP with a transparent background works best, at least 128×128 px." },
    { name: "forBusiness", label: "Show in the 'For businesses' tab", type: "checkbox" },
    { name: "forStudents", label: "Show in the 'For students' tab", type: "checkbox" },
    order,
  ],
},
  roles: {
    label: "Experience (cards)", singular: "experience",
    listLabel: (d) => s(d.org),
    listMeta: (d) => `${s(d.group) === "past" ? "Past" : "Current"} · ${[s(d.start), s(d.end)].filter(Boolean).join(" – ")}`,
    fields: [
      { name: "org", label: "Organisation", type: "text", required: true, max: 120 },
      { name: "role", label: "Role", type: "text", max: 120 },
      { name: "group", label: "Where it shows (type: current or past)", type: "text", required: true, max: 10, help: "Type current (What I do now) or past (Past experience)." },
      { name: "start", label: "Start date", type: "text", datePicker: "month", max: 30, help: "For example: Jan 2023" },
      { name: "end", label: "End date", type: "text", datePicker: "month", presentAsEmpty: true, max: 30, help: "Leave empty if still working there (shows 'Present')." },
      { name: "note", label: "Short note (optional)", type: "textarea", max: 300 },
      { name: "details", label: "Bullet points (one per line)", type: "textarea", max: 3000, help: "Each line becomes one bullet point. Example: Course Delivery: Delivered training..." },
      order,
    ],
  },
  education: {
    label: "Education", singular: "education",
    listLabel: (d) => s(d.institution), listMeta: (d) => [s(d.degree), s(d.years)].filter(Boolean).join(" · "),
    fields: [
      { name: "institution", label: "Institution", type: "text", required: true, max: 150 },
      { name: "degree", label: "Degree or program", type: "text", max: 150 },
      { name: "years", label: "Years", type: "text", datePicker: "range", allowDateRange: true, max: 40, help: "For example: 2018 – 2022" },
      { name: "note", label: "Short note (optional)", type: "textarea", max: 300 },
      order,
    ],
  },
  certifications: {
    label: "Certifications", singular: "certification",
    listLabel: (d) => s(d.title),
    listMeta: (d) => [s(d.issuer), s(d.year)].filter(Boolean).join(" · "),
    fields: [
      { name: "title", label: "Certification name", type: "text", required: true, max: 150 },
      { name: "issuer", label: "Issued by", type: "text", max: 150 },
      { name: "year", label: "Year", type: "text", datePicker: "year", allowDateRange: true, max: 20 },
      { name: "details", label: "Courses (one per line, optional)", type: "textarea", max: 2000, help: "Each line becomes one course under this certification." },
      { name: "link", label: "Credential verification link (optional)", type: "text", max: 500, pattern: /^https:\/\//, patternMessage: "Link must start with https://" },
      { name: "issueDate", label: "Issue date (optional)", type: "date" },
      { name: "credentialId", label: "Credential ID (optional; public)", type: "text", max: 150 },
      { name: "image", label: "Certificate image", type: "image", maxImageChars: 650000, help: "Upload a certificate without private personal information. Original aspect ratio is preserved on the website." },
      { name: "issuerLogo", label: "Issuing organization logo (optional)", type: "image", maxImageChars: 150000 },
      { name: "hidden", label: "Hide from public About and CV pages", type: "checkbox" },
      order,
    ],
  },
  activities: {
    label: "Events & Activities", singular: "activity", idField: "slug",
    listLabel: (d) => s(d.title),
    listMeta: (d) => [s(d.category), s(d.date), s(d.organization)].filter(Boolean).join(" · "),
    fields: [
      { name: "slug", label: "URL slug", type: "text", required: true, max: 80, pattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, readonlyOnEdit: true, help: "Example: ai-marketing-workshop. Cannot be changed after creation." },
      { name: "title", label: "Activity title", type: "text", required: true, max: 150 },
      { name: "category", label: "Category", type: "select", required: true, options: ["Workshops", "Guest Sessions", "Alumni Meetups", "Academic Activities", "Seminars & Conferences", "Corporate Training", "Community Engagement", "Achievements"] },
      { name: "organization", label: "Institute / organization", type: "text", max: 150 },
      { name: "role", label: "Your role", type: "text", max: 100 },
      { name: "date", label: "Activity date", type: "date", required: true },
      { name: "location", label: "Location", type: "text", max: 150 },
      { name: "summary", label: "Short description", type: "textarea", required: true, max: 350 },
      { name: "description", label: "Full description", type: "longtext", required: true, max: 20000, help: "Use separate paragraphs for readability." },
      { name: "image", label: "Featured image", type: "image", help: "Use a photo you have permission to publish. Add gallery photos after saving." },
      { name: "videoUrl", label: "YouTube or video link (optional)", type: "text", max: 500, pattern: /^https:\/\// },
      { name: "seoTitle", label: "SEO title (optional)", type: "text", max: 100 },
      { name: "seoDescription", label: "SEO description (optional)", type: "textarea", max: 300 },
      { name: "featured", label: "Show on homepage (latest 3 selected activities)", type: "checkbox" },
      { name: "published", label: "Published (untick for draft)", type: "checkbox" },
    ],
  },
  activityPhotos: {
    label: "Activity gallery photos", singular: "gallery photo",
    listLabel: (d) => s(d.caption) || s(d.activitySlug),
    listMeta: (d) => s(d.activitySlug),
    fields: [
      { name: "activitySlug", label: "Activity URL slug", type: "text", required: true, max: 80, pattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, help: "Enter the slug of a saved activity." },
      { name: "image", label: "Photo", type: "image", required: true },
      { name: "caption", label: "Caption / image description", type: "text", max: 200 },
      order,
    ],
  },
  achievements: {
    label: "Achievements", singular: "achievement",
    listLabel: (d) => s(d.title), listMeta: (d) => s(d.year),
    fields: [
      { name: "title", label: "Achievement", type: "text", required: true, max: 150 },
      { name: "year", label: "Year", type: "text", datePicker: "year", allowDateRange: true, max: 40 },
      { name: "text", label: "Details (optional)", type: "textarea", max: 600 },
      order,
    ],
  },
  expertise: {
    label: "Areas of expertise", singular: "area",
    listLabel: (d) => s(d.title), listMeta: (d) => s(d.text).slice(0, 120),
    fields: [
      { name: "title", label: "Area", type: "text", required: true, max: 120 },
      { name: "text", label: "Description (optional)", type: "textarea", max: 300 },
      order,
    ],
  },
  skills: {
    label: "Technical skills", singular: "skill group",
    listLabel: (d) => s(d.title),
    listMeta: (d) => s(d.items).slice(0, 120),
    fields: [
      { name: "title", label: "Group name", type: "text", required: true, max: 120, help: "For example: Graphic design & UI/UX" },
      { name: "items", label: "Tools or skills (one per line)", type: "textarea", required: true, max: 2000, help: "Each line becomes one skill tag." },
      order,
    ],
  },
  cv: {
    label: "CV download", singular: "CV link",
    listLabel: () => "Current CV",
    listMeta: (d) => s(d.url),
    fields: [
      { name: "url", label: "CV download link", type: "text", required: true, max: 400, pattern: /^https:\/\//, patternMessage: "Link must start with https://", help: "Paste the Google Drive link here. Keep only one entry." },
    ],
  },
  pages: {
    label: "Page visibility", singular: "page", idField: "slug",
    listLabel: (d) => s(d.title) || s(d.slug),
    listMeta: (d) => (d.visible === false ? "Hidden" : "Visible"),
    fields: [
      { name: "slug", label: "Page", type: "text", required: true, max: 40, pattern: /^[a-z-]+$/, patternMessage: "Use lowercase letters and hyphens only.", readonlyOnEdit: true, help: "consulting, training, work-with-me, contact, blog or about" },
      { name: "title", label: "Name (for your reference)", type: "text", max: 80 },
      { name: "visible", label: "Visible on the website", type: "checkbox", help: "Untick to hide the page. Visitors will see a 404 page." },
    ],
  },
};

// CV visibility is independent of public website visibility.
for (const key of ["roles", "education", "certifications", "expertise", "achievements", "work", "skills"]) {
  collections[key].fields.push({ name: "excludeFromCv", label: "Exclude from CV only", type: "checkbox" });
}
collections.activities.fields.push({ name: "includeInCv", label: "Include this published activity in CV", type: "checkbox" });

// Same persisted icon controls for every supported content collection.
for (const key of Object.keys(iconCollections)) {
  const fields = collections[key].fields;
  if (!fields.some(f => f.name === "iconUrl")) fields.push({name:"iconUrl",label:"Custom icon",type:"image",maxImageChars:120000});
  fields.push({name:"iconMode",label:"Icon mode",type:"select",options:["auto","manual","custom"]}, {name:"iconName",label:"Library icon",type:"select",options:manualIconOptions});
}
