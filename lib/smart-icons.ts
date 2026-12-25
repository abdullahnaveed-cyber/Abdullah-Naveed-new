// Shared, deterministic icon catalogue. No API requests or AI tokens required.
import { LIBRARY_NAMES } from "./icon-studio-policy";
export const iconNames = {
  target: "Brand strategy", bot: "Artificial intelligence", workflow: "Automation", shopping: "E-commerce", palette: "Graphic design", film: "Video & animation", code: "Web development", megaphone: "Marketing", search: "SEO & search", chart: "Analytics & performance", briefcase: "Consulting & business", education: "Education", book: "Curriculum & learning", users: "Teams & community", award: "Certification", trophy: "Achievement", calendar: "Events", presentation: "Workshops & speaking", globe: "Web & international", clock: "Time & productivity", rocket: "Growth & launch", layers: "Design & systems", package: "Product & sourcing", calculator: "Finance & costing", receipt: "Tax & duties", handshake: "Partnerships", checklist: "Assessment & audit", mouse: "Advertising & clicks", eye: "Optimization & visibility", sparkles: "Generative AI", mail: "Email & messaging", phone: "Phone & calls", location: "Location", question: "Guidance & questions",
} as const;
export type IconName = keyof typeof iconNames;
const localSolarNames=new Set(LIBRARY_NAMES);
export const manualIconOptions:string[]=[...Object.keys(iconNames),...LIBRARY_NAMES.map(n=>'solar:'+n)];
export function isManualIconName(v:unknown):v is string {return isIconName(v)||(typeof v==='string'&&v.startsWith('solar:')&&localSolarNames.has(v.slice(6)));}
export type IconMode = "auto" | "manual" | "custom";
export type SmartIconFields = { iconMode?: string; iconName?: string; iconUrl?: string };
export type IconContext = "service" | "course" | "problem" | "education" | "certification" | "achievement" | "expertise" | "skills" | "activity" | "method" | "path" | "contact";
const defaults: Record<IconContext, IconName> = {service:"briefcase",course:"book",problem:"target",education:"education",certification:"award",achievement:"trophy",expertise:"target",skills:"layers",activity:"calendar",method:"checklist",path:"briefcase",contact:"mail"};
const rules: readonly [IconName, RegExp][] = [
  ["mouse", /\b(ads?|advertising|ppc|paid media|meta ads|google ads)\b/],
  ["mail", /\b(email marketing|newsletter|whatsapp marketing)\b/],
  ["workflow", /\b(automat\w*|workflow\w*|agentic|ai agents?)\b/],
  ["search", /\b(seo|sem|aeo|geo|sxo|search engine|search optimization)\b/],
  ["receipt", /\b(tax\w*|duties|import duty)\b/], ["calculator", /\b(costing|profitability|accounting|finance|commerce degree)\b/],
  ["package", /\b(product (research|sourcing|hunting|listing)|inventory|logistics)\b/],
  ["shopping", /\b(e[ -]?commerce|shopify|woocommerce|online stor\w*|retail)\b/],
  ["film", /\b(video\w*|animat\w*|motion graphics|filmmaking)\b/],
  ["palette", /\b(graphic\w*|design\w*|ui[ /-]?ux|creative direction|visual identity|illustrat\w*)\b/],
  ["code", /\b(web development|website\w*|wordpress|coding|programming|software|computer science)\b/],
  ["target", /\b(brand\w*|positioning|strategic planning)\b/],
  ["chart", /\b(performance marketing|analytics|reporting|conversion|metrics|data analysis)\b/],
  ["sparkles", /\b(generative ai|prompt engineering)\b/],
  ["bot", /\b(ai|artificial intelligence|machine learning|chatbot\w*)\b/],
  ["megaphone", /\b(marketing|advertis\w*|social media|campaign\w*|content strategy)\b/],
  ["handshake", /\b(partnership\w*|supplier\w*|negotiation)\b/],
  ["checklist", /\b(exam\w*|assessment\w*|audit\w*|evaluation\w*|testing)\b/],
  ["presentation", /\b(workshop\w*|speaker\w*|speaking|seminar\w*|conference\w*|guest session\w*)\b/],
  ["users", /\b(meetup\w*|alumni|community|team\w*|leadership|mentoring|networking)\b/],
  ["trophy", /\b(award\w*|recognition|achievement\w*)\b/],
  ["award", /\b(certificat\w*|credential\w*)\b/],
  ["education", /\b(bachelor\w*|degree\w*|education|academic|matric\w*|intermediate|graduat\w*)\b/],
  ["book", /\b(curriculum|course\w*|teach\w*|train\w*|learn\w*|student\w*)\b/],
  ["rocket", /\b(growth|launch\w*|scale|startup\w*)\b/],
  ["clock", /\b(time|productivity|schedule\w*)\b/],
  ["briefcase", /\b(consult\w*|business\w*|hire|hiring)\b/],
  ["phone", /\b(phone|call\w*)\b/], ["location", /\b(location|office|map)\b/], ["mail", /\b(email|contact|message\w*)\b/],
];
export function isIconName(v: unknown): v is IconName { return typeof v === "string" && Object.prototype.hasOwnProperty.call(iconNames,v); }
export function autoIcon(title: string, context: IconContext = "service", secondary = ""): IconName {
  // Title wins over description/category, and specialist words win over broad terms.
  if (context === "education") return /computer science|software|programming/i.test(title) ? "code" : /commerce|finance|accounting/i.test(title) ? "calculator" : "education";
  for (const text of [title, secondary]) {
    const normalized = text.normalize("NFKC").toLowerCase().replace(/[_–—]/g," ");
    const match = rules.find(([,pattern]) => pattern.test(normalized));
    if (match) return match[0];
  }
  return defaults[context];
}
export function safeIconUrl(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v)) return v;
  if (/^\/(?!\/)[^\s\\<>"']+$/.test(v)) return v;
  try { const u = new URL(v); if (u.protocol === "https:" && !u.username && !u.password) return u.href; } catch {}
  return undefined;
}
export function readIconFields(d: Record<string,unknown>): SmartIconFields {
  return {iconMode: typeof d.iconMode === "string" ? d.iconMode : undefined, iconName: isManualIconName(d.iconName) ? d.iconName : undefined, iconUrl: safeIconUrl(d.iconUrl)};
}
export function resolveIcon(fields: SmartIconFields, title: string, context: IconContext, secondary = "", legacyUrl?: string | null): {name: IconName; url?: string} {
  const name = fields.iconMode === "manual" && isIconName(fields.iconName) ? fields.iconName : autoIcon(title,context,secondary);
  const url = fields.iconMode === "auto" || fields.iconMode === "manual" ? undefined : safeIconUrl(fields.iconUrl) || safeIconUrl(legacyUrl);
  return {name,url};
}
export const iconCollections: Record<string, IconContext> = {services:"service",courses:"course",problems:"problem",education:"education",certifications:"certification",achievements:"achievement",expertise:"expertise",skills:"skills",activities:"activity"};
