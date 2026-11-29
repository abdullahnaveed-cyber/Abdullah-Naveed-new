// CV data from Abdullah_Naveed_Resume. Used automatically when the admin has no entries yet.
export type CvRole = { org: string; role: string; start: string; end: string; note: string; details: string[] };
export type CvEducation = { institution: string; degree: string; years: string; note: string };
export type CvCertification = { title: string; issuer: string; year: string; details: string[] };
export type CvAchievement = { title: string; year: string; text: string };
export type CvSkillGroup = { title: string; items: string[] };

export const CV = {
  name: "Abdullah Naveed",
  title: "Digital Media Strategist, Educator & AI-Driven Creative Lead",
  phone: "+92 335 3826046",
  email: "abdullahnaveed2k@gmail.com",
  linkedin: "linkedin.com/in/itsabdullahnaveedofficial",
  address: "B-09, Erum Center, Gulshan e Iqbal, Karachi",
  statement:
    "Digital Media Strategist and Educator with 7+ years of hands-on industry experience in graphic design, digital marketing, UI/UX, and brand strategy — working with real clients and brands across Pakistan. Currently serving as Head of Media Faculty, Pakistan, at SMIT, overseeing media faculty operations nationwide, with 4+ years of training and curriculum development experience that has equipped 1,000+ students across SMIT, Saylani, and other leading institutes with market-ready digital skills, and experienced in leading training programs at scale, hiring and mentoring trainers, and designing practical, outcome-based curricula. Passionate about bridging the gap between industry practice and academic learning.",

  current: [
    {
      org: "KIPS CSS / TNS | Karachi", role: "E-Commerce & Performance Marketing Trainer", start: "2026", end: "", note: "",
      details: [
        "Role Focus: Delivering structured training in E-Commerce and Performance Marketing, covering platform operations, campaign strategy, and performance advertising.",
        "Curriculum Design: Designing course content aligned with industry standards, incorporating real-world case studies and hands-on campaign exercises.",
        "Teaching Approach: Applying a practical, outcome-based training methodology drawn from prior roles, focused on portfolio-ready, employable skill-building.",
      ],
    },
    {
      org: "SAYLANI IT | Karachi", role: "Head of Media Faculty, Pakistan", start: "2025", end: "", note: "",
      details: [
        "National Oversight: Overseeing media faculty operations across all Saylani IT campuses nationwide.",
        "Hiring & Reporting: Leading trainer hiring and managing performance reporting across campuses.",
        "Workshop & Trainer Management: Organizing workshops and managing trainer teams to maintain consistent training quality.",
        "Curriculum & Batch Planning: Designing course curriculum, managing student batches, and planning final assessments.",
        "Event Management: Planning and executing Creativity Night and other faculty-wide events.",
      ],
    },
    {
      org: "NexSkill Karachi", role: "Digital Marketing Trainer (Part Time)", start: "2024", end: "", note: "",
      details: [
        "Course Delivery: Delivered structured training for the Certificate in Digital Marketing, equipping 100+ students with market-ready digital marketing skills.",
        "Curriculum Design: Focused on real-world application of SEO, Social Media Marketing, and Paid Advertising to prepare students for the industry.",
        "Student Outcomes: Achieved a 90% success rate for students passing industry certification exams and securing employment.",
      ],
    },
    {
      org: "Saylani Mass IT Training", role: "Faculty Head – Graphic Design & Creative Media", start: "2022", end: "", note: "",
      details: [
        "Course Delivery: Delivering specialized training in Graphic Design and Digital Marketing, equipping 1,000+ students with market-ready skills.",
        "Teaching Methodology: Intensive training and real-world project execution to bridge theory and practice.",
        "Student Outcomes: Maintained high success rates through practical, outcome-based learning.",
        "Visual Leadership: Led creation of impactful visuals across brand touchpoints — social media, marketing materials, packaging, and in-store branding.",
        "Brand Strategy: Elevated brand identity with consistent visual storytelling across physical and digital channels.",
        "Engagement Growth: Designed high-performing creative assets that drove customer engagement and brand recall.",
      ],
    },
  ] as CvRole[],

  past: [
    {
      org: "M-Tech IT Institute", role: "Lead Instructor – Digital Skills (Part Time)", start: "2022", end: "2024", note: "",
      details: [
        "Course Delivery: Delivered structured training programs in Graphic Design and Digital Marketing, successfully equipping 300+ students with essential technical and creative competencies.",
        "Curriculum Design: Emphasized real-world applications of Adobe Creative Cloud and Digital Strategy to develop industry-ready professionals.",
        "Student Outcomes: Achieved a measurable 80% improvement in student portfolio quality and successful market placements.",
      ],
    },
    {
      org: "Malaysian Learning Hub", role: "Creative Design Lead & Faculty (Part Time)", start: "2022", end: "2024", note: "",
      details: [
        "Course Delivery: Designed and delivered expert training in Graphics, Video Editing, and UI/UX Design, mentoring 500+ students annually.",
        "Curriculum Design: Integrated industry-standard tools and real-world client briefs to build skills in visual storytelling and branding.",
        "Student Outcomes: Achieved a 90% success rate for graduates securing industry roles.",
      ],
    },
    {
      org: "Asan Wellness", role: "Graphics & Social Media Lead", start: "2021", end: "2022", note: "",
      details: [
        "Visual Strategy: Created impactful visuals for social media, campaigns, packaging, and in-store branding, boosting brand identity and engagement.",
        "Social Media Management: Managed end-to-end social media strategy and content planning across platforms.",
        "Creative Impact: Translated marketing objectives into compelling visuals while maintaining brand consistency.",
      ],
    },
    {
      org: "Kayser Pakistan", role: "Brand Visualizer & Content Manager", start: "2021", end: "2021", note: "",
      details: [
        "Visual Identity: Created complete visual identities — logos, websites, and marketing materials — turning client ideas into impactful visuals.",
        "Multimedia Storytelling: Combined graphic design, video editing, and animation to craft compelling brand stories.",
        "Client Management: Managed client briefs to deliver creative solutions meeting marketing objectives.",
      ],
    },
    {
      org: "Viper Group Of Company (The Digital Partner)", role: "Creative Digital Specialist", start: "2019", end: "2021", note: "",
      details: [
        "Technical Drafting: Prepared detailed technical drawings, planning designs, and submission packages meeting project specifications and industry standards.",
      ],
    },
    { org: "Arch Vision Plus", role: "CAD Operator", start: "2017", end: "2018", note: "", details: [] },
  ] as CvRole[],

  education: [
    { institution: "Benazir Bhutto Shaheed University", degree: "Bachelor of Commerce", years: "2026", note: "Examinations completed — result awaited (2026)" },
    { institution: "Govt. Islamia Arts & Commerce", degree: "Intermediate in Commerce", years: "2019", note: "Karachi, Pakistan" },
    { institution: "Little Wood Secondary School", degree: "Matric in Computer Science", years: "2017", note: "Karachi, Pakistan" },
  ] as CvEducation[],

  certifications: [
    { title: "Google", issuer: "Coursera", year: "2025", details: ["Introduction to AI", "Foundations of Digital Marketing and E-Commerce", "Foundations of UX Design"] },
    { title: "Meta Blueprint", issuer: "Meta", year: "2025", details: ["Ads Manager", "Campaign Objectives", "Ad Creative", "Audience Targeting", "Analytics & Reporting", "A/B Testing", "Privacy & Brand Safety"] },
    { title: "Alison", issuer: "Alison", year: "2025", details: ["Prompt Engineering for AI Applications"] },
    { title: "PAFLA x Google", issuer: "PAFLA", year: "2024", details: ["Soft Skills Program"] },
    { title: "SMIT - Saylani IT", issuer: "Saylani IT", year: "2020 – 2021", details: ["Graphic Designing", "Video Editing"] },
  ] as CvCertification[],

  achievements: [
    { title: "1,000+ students trained", year: "2021 – Present", text: "Successfully equipped over 1,000 aspiring professionals with industry-relevant digital skills across SMIT, Saylani, M-Tech, NexSkill, and Malaysian Learning Hub." },
    { title: "Guest trainer appreciation", year: "September 2025", text: "The Education Hub: invited as Guest Trainer to conduct a specialized Digital Marketing workshop." },
    { title: "Dedicated service award", year: "February 2023", text: "Malaysian Learning Hub: awarded for outstanding dedication and contribution to student training and development." },
    { title: "Darvesh (Gulf Food campaign)", year: "", text: "Executed end-to-end visual campaign for Gulf Food (Dubai). Designed premium booth branding and marketing collateral, ensuring a strong international market presence." },
    { title: "Creativity Night", year: "", text: "Directed full event operations, managing a team of supervisors to align team workflows. Oversaw participant evaluation and prize distribution for a competitive design event." },
    { title: "Arlumina (Shopify store)", year: "", text: "Developed a robust store using advanced theme customization and app integrations. Optimized UI/UX for mobile responsiveness, ensuring a seamless commercial launch." },
  ] as CvAchievement[],

  expertise: [
    "Faculty Development", "Curriculum Development", "Brand Strategy", "Event Management", "Team Leadership",
    "Public Speaking", "Creative Direction", "Project Management", "Conflict Resolution", "Talent Development",
  ],

  skills: [
    { title: "Graphic design & UI/UX", items: ["Adobe Photoshop", "Adobe Illustrator", "Adobe InDesign", "Adobe XD", "Figma", "Canva", "Adobe Lightroom"] },
    { title: "Digital marketing & strategy", items: ["SEO", "Google Ads", "Meta Ads Manager", "Google Search Console", "Lead Generation", "LinkedIn Marketing", "Social Media Marketing", "Google Analytics", "Email Marketing", "Conversion Rate Optimization", "Content Strategy", "Influencer Marketing", "WhatsApp Marketing"] },
    { title: "Web & e-commerce", items: ["Shopify (store design & app integration)", "WordPress", "Website management", "Content management systems"] },
    { title: "Video, animation & AI", items: ["Adobe Premiere Pro", "Adobe After Effects", "CapCut", "Generative AI (ChatGPT, Midjourney, Gemini)"] },
    { title: "Teaching & training tools", items: ["Google Classroom", "Zoom", "Microsoft Teams", "Canva for Education", "Curriculum development", "Outcome-based learning", "Practical assessment", "Student mentoring"] },
  ] as CvSkillGroup[],
};
