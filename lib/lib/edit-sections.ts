// Sections shown in the on-site editor. Keys match Site settings.
export type EditSection = { id: string; title: string; help: string; keys: string[] };

export const editSections: EditSection[] = [
  { id: "hero", title: "Hero (top of home page)", help: "Photo, name, the line under the name and the roles.", keys: ["heroImage", "heroName", "heroZoom", "heroPosX", "heroPosY", "valueStatement", "heroRoles"] },
  { id: "paths", title: "Three cards under the hero", help: "The cards that ask what brings the visitor here.", keys: ["path1Title", "path1Hint", "path2Title", "path2Hint", "path3Title", "path3Hint"] },
  { id: "about", title: "About (home page)", help: "The big paragraph under the hero.", keys: ["aboutLead", "aboutRest"] },
  { id: "numbers", title: "Numbers", help: "Up to four numbers. Leave a pair empty to hide it.", keys: ["stat1Value", "stat1Label", "stat2Value", "stat2Label", "stat3Value", "stat3Label", "stat4Value", "stat4Label"] },
  { id: "method", title: "How I work", help: "Your three steps.", keys: ["methodName", "step1Title", "step1Text", "step2Title", "step2Text", "step3Title", "step3Text"] },
  { id: "guide", title: "Email signup box", help: "The guide sign-up box near the bottom of the home page.", keys: ["guideSpacing"] },
  { id: "contact", title: "Contact and social", help: "Shown in the footer and on the contact page.", keys: ["email", "phone", "whatsapp", "instagram", "linkedin", "youtube", "facebook"] },
  { id: "brand", title: "Logo, font and colours", help: "Used across the whole site.", keys: ["logoImage", "logoHeight", "faviconImage", "fontChoice", "colorBrand", "colorBrandDark", "colorNavy", "colorInk", "colorPage"] },
  { id: "consulting", title: "Consulting page", help: "Heading and intro at the top of the page.", keys: ["consultingTitle", "consultingIntro"] },
  { id: "training", title: "Training page", help: "Heading and intro at the top of the page.", keys: ["trainingTitle", "trainingIntro"] },
  { id: "work", title: "Work With Me page", help: "Heading and intro at the top of the page.", keys: ["workTitle", "workIntro"] },
  { id: "story", title: "About page: My story", help: "A photo and the story text.", keys: ["storyImage", "storyText"] },
  { id: "seo", title: "Search and sharing", help: "Title and description shown on Google for the home page.", keys: ["seoTitle", "seoDescription"] },
];
