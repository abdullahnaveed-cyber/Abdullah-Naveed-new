import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { adminDb, firebaseConfigured } from "@/lib/firebase-admin";
import { getSettings, SETTINGS_LABELS, type SettingsKey } from "@/lib/settings";
import { FONT_OPTIONS } from "@/lib/theme";
import { ImageInput } from "@/components/admin/ImageInput";
import { SaveForm } from "@/components/admin/SaveForm";
import { Badge, Card, CardHeader, Notice, PageHeader, btnDark, btnLight, input } from "@/components/admin/ui";
import { saveSettings } from "./actions";

const tabs = [
  { id: "brand", label: "Brand" },
  { id: "home", label: "Home page" },
  { id: "contact", label: "Contact and social" },
  { id: "pages", label: "Other pages" },
  { id: "seo", label: "Search and sharing" },
] as const;
type TabId = (typeof tabs)[number]["id"];

const groups: { tab: TabId; title: string; help: string; keys: SettingsKey[] }[] = [
  { tab: "brand", title: "Logo, font and colours", help: "Used across the whole site.", keys: ["logoImage", "footerLogoImage", "logoHeight", "footerLogoHeight", "faviconImage", "fontChoice", "colorBrand", "colorBrandDark", "colorNavy", "colorInk", "colorPage"] },
  { tab: "home", title: "Top of the page (hero)", help: "Your photo, the line under your name and the roles.", keys: ["heroImage", "heroName", "heroZoom", "heroPosX", "heroPosY", "valueStatement", "heroRoles"] },
  { tab: "home", title: "Spacing", help: "Extra room around each section on the home page. 0 keeps the default spacing.", keys: ["sectionPad", "sectionGap"] },
  { tab: "home", title: "Email signup box", help: "The guide sign-up box near the bottom of the home page.", keys: ["guideSpacing"] },
  { tab: "home", title: "Three cards under the hero", help: "The cards that ask what brings the visitor here.", keys: ["path1Title", "path1Hint", "path2Title", "path2Hint", "path3Title", "path3Hint"] },
  { tab: "home", title: "About", help: "The big paragraph on the home page.", keys: ["aboutLead", "aboutRest"] },
  { tab: "home", title: "Numbers", help: "Up to four numbers under the About text. Leave a pair empty to hide it.", keys: ["stat1Value", "stat1Label", "stat2Value", "stat2Label", "stat3Value", "stat3Label", "stat4Value", "stat4Label"] },
  { tab: "home", title: "How I work", help: "Your three steps.", keys: ["methodName", "step1Title", "step1Text", "step2Title", "step2Text", "step3Title", "step3Text"] },
  { tab: "contact", title: "Contact details", help: "Shown in the footer and on the contact page. Clear a box to hide it.", keys: ["email", "phone", "whatsapp"] },
  { tab: "contact", title: "Google Maps & office location", help: "Only enter a public business location. In Google Maps, open your location, choose Share > Embed a map > Copy HTML, then paste the code below. The address is used for the directions button. Leave both blank if you do not want to publish a location (an existing environment map URL is still used).", keys: ["contactMapAddress", "contactMapEmbed"] },
  { tab: "contact", title: "Social links", help: "Full web addresses starting with https://. Clear a box to hide the icon.", keys: ["instagram", "linkedin", "youtube", "facebook"] },
  { tab: "pages", title: "Privacy policy and terms", help: "Use ## before a heading. Leave a blank line between paragraphs. Start a line with - for a bullet point.", keys: ["privacyText", "termsText"] },
  { tab: "pages", title: "About page: My story", help: "A photo and the story text on the About page.", keys: ["storyImage", "storyText"] },
  { tab: "pages", title: "Consulting page", help: "Legacy heading and intro overrides. Clear to use the strategic advisory copy in the Site Editor.", keys: ["consultingTitle", "consultingIntro"] },
  { tab: "pages", title: "Training page", help: "Heading and intro at the top of the page.", keys: ["trainingTitle", "trainingIntro"] },
  { tab: "pages", title: "Work With Me page", help: "Heading and intro at the top of the page.", keys: ["workTitle", "workIntro"] },
  { tab: "pages", title: "Books page", help: "Heading, intro, gold points (one per line), 3 steps and FAQs. Books themselves: Admin > Books & readers.", keys: ["booksEyebrow","booksTitle","booksIntro","booksPoints","booksStep1Title","booksStep1Text","booksStep2Title","booksStep2Text","booksStep3Title","booksStep3Text","booksFaqEyebrow","booksFaqHeading","booksFaqIntro","booksFaq1Q","booksFaq1A","booksFaq2Q","booksFaq2A","booksFaq3Q","booksFaq3A","booksFaq4Q","booksFaq4A"] },
  { tab: "pages", title: "Reader login page", help: "Text on /books/login.", keys: ["readerLoginEyebrow","readerLoginTitle","readerLoginIntro","readerLoginHelp"] },
  { tab: "pages", title: "Free Resources page", help: "Heading/intro and coming-soon text. Resources themselves: Admin > Free resources.", keys: ["resourcesEyebrow","resourcesTitle","resourcesIntro","resourcesEmptyTitle","resourcesEmptyText"] },
  { tab: "pages", title: "Apply / Admission page", help: "Heading, intro, steps (one per line), help text and FAQs. Applications: Admin > Leads.", keys: ["applyEyebrow","applyTitle","applyIntro","applySteps","applyHelpText","applyFaqEyebrow","applyFaqHeading","applyFaqIntro","applyFaq1Q","applyFaq1A","applyFaq2Q","applyFaq2A","applyFaq3Q","applyFaq3A"] },
  { tab: "seo", title: "Home page in search results", help: "The title and description people see on Google and when the home page is shared. Leave empty to use the built-in text.", keys: ["seoTitle", "seoDescription"] },
];

// Plain-language labels for the admin. Other labels come from SETTINGS_LABELS.
const plain: Partial<Record<SettingsKey, string>> = {
  valueStatement: "Short line under your name",
  heroRoles: "Roles under your name (one per line)",
  logoImage: "Logo (optional)",
  footerLogoImage: "Footer logo (optional)",
  fontChoice: "Font",
  colorBrand: "Main colour (buttons and accents)",
  colorBrandDark: "Hover colour (darker main colour)",
  colorNavy: "Dark sections colour",
  colorInk: "Text colour",
  colorPage: "Page background colour",
  gtmId: "Google Tag Manager ID",
  ga4Id: "Google Analytics ID (only if you don't use Tag Manager)",
  metaPixelId: "Meta Pixel ID",
  googleVerification: "Google Search Console code",
  metaVerification: "Meta domain verification code",
  seoTitle: "Page title (about 60 characters)",
  seoDescription: "Page description (about 155 characters)",
  methodName: "Heading (leave empty to show \"How I work\")",
};
for (let i = 1; i <= 4; i++) {
  plain[`stat${i}Value` as SettingsKey] = `Number ${i}: figure (e.g. 500+)`;
  plain[`stat${i}Label` as SettingsKey] = `Number ${i}: caption (e.g. Happy clients)`;
}
for (let i = 1; i <= 3; i++) {
  plain[`path${i}Title` as SettingsKey] = `Card ${i}: heading`;
  plain[`path${i}Hint` as SettingsKey] = `Card ${i}: short description`;
  plain[`step${i}Title` as SettingsKey] = `Step ${i}: heading`;
  plain[`step${i}Text` as SettingsKey] = `Step ${i}: description`;
}

const longKeys: SettingsKey[] = ["aboutLead", "aboutRest", "heroRoles", "consultingIntro", "trainingIntro", "workIntro", "step1Text", "step2Text", "step3Text", "booksIntro", "booksPoints", "booksStep1Text", "booksStep2Text", "booksStep3Text", "booksFaq1A", "booksFaq2A", "booksFaq3A", "booksFaq4A", "readerLoginIntro", "readerLoginHelp", "resourcesIntro", "resourcesEmptyText", "applyIntro", "applySteps", "applyHelpText", "applyFaq1A", "applyFaq2A", "applyFaq3A"];
const colorKeys: SettingsKey[] = ["colorBrand", "colorBrandDark", "colorNavy", "colorInk", "colorPage"];

async function customKeys(): Promise<Set<string>> {
  if (!firebaseConfigured) return new Set();
  try {
    return new Set(Object.keys((await adminDb().collection("settings").doc("site").get()).data() ?? {}));
  } catch {
    return new Set();
  }
}

function Field({ k, value, custom }: { k: SettingsKey; value: string; custom: boolean }) {
  const id = `s-${k}`;
  const title = plain[k] ?? SETTINGS_LABELS[k];
  const badge = <Badge tone={custom ? "info" : "neutral"}>{custom ? "Custom" : "Default"}</Badge>;
  if (k === "contactMapEmbed") return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{title}</label>
      <textarea id={id} name={k} rows={5} maxLength={6000} defaultValue={value} className={`${input} break-all`} spellCheck={false} />
      <p className="mt-1.5 text-xs text-[#616161]">Paste the full iframe or only its src URL. Do not paste a normal Maps share link.</p>
    </div>
  );
  if (k === "heroImage") return <ImageInput name={k} label={title} defaultValue={value} help="Best with a tall photo on a plain background. Large photos are shrunk automatically." />;
  if (k === "privacyText" || k === "termsText") return (
    <div key={k}>
      <label htmlFor={`s-${k}`} className="mb-1.5 block text-sm font-medium">{title}</label>
      <textarea id={`s-${k}`} name={k} rows={18} maxLength={20000} defaultValue={value} className={input} />
    </div>
  );
  if (k === "storyImage") return <ImageInput key={k} name={k} label={title} defaultValue={value} help="Shown next to the story text." />;
  if (k === "storyText") return (
    <div key={k}>
      <label htmlFor={`s-${k}`} className="mb-1.5 block text-sm font-medium">{title}</label>
      <textarea id={`s-${k}`} name={k} rows={10} maxLength={4000} defaultValue={value} className={input} />
    </div>
  );
  if (k === "guideSpacing") return (
    <div key={k}>
      <label htmlFor="s-guideSpacing" className="mb-1.5 block text-sm font-medium">{title}</label>
      <select id="s-guideSpacing" name={k} defaultValue={value} className={input}>
        <option value="small">Small</option>
        <option value="medium">Medium</option>
        <option value="large">Large</option>
      </select>
    </div>
  );
  if (k === "sectionPad" || k === "sectionGap") return (
    <div key={k}>
      <label htmlFor={`s-${k}`} className="mb-1.5 block text-sm font-medium">{title}</label>
      <input id={`s-${k}`} name={k} type="number" min={0} max={120} step={1} defaultValue={value} className={input} />
    </div>
  );
  if (k === "logoHeight" || k === "footerLogoHeight") return (
    <div key={k}>
      <label htmlFor={`s-${k}`} className="mb-1.5 block text-sm font-medium">{title}</label>
      <input id={`s-${k}`} name={k} type="number" min={20} max={80} step={1} defaultValue={value} className={input} />
    </div>
  );
  if (k === "heroZoom" || k === "heroPosX" || k === "heroPosY") {
    const [lo, hi] = k === "heroZoom" ? [50, 200] : [0, 100];
    return (
      <div key={k}>
        <label htmlFor={`s-${k}`} className="mb-1.5 block text-sm font-medium">{title}</label>
        <input id={`s-${k}`} name={k} type="number" min={lo} max={hi} step={1} defaultValue={value} className={input} />
      </div>
    );
  }
  if (k === "faviconImage") return <ImageInput name={k} label={title} defaultValue={value} maxSide={256} maxChars={100000} keepAlpha help="A small square picture, for example your logo or initials. Shown in the browser tab." />;
  if (k === "logoImage" || k === "footerLogoImage") return <ImageInput name={k} label={title} defaultValue={value} maxSide={600} maxChars={300000} keepAlpha help="Keep it small and simple. A transparent PNG works. Leave empty to show your name." />;
  if (k === "fontChoice") {
    return (
      <div>
        <div className="mb-1.5 flex items-center justify-between"><label htmlFor={id} className="text-sm font-medium">{title}</label>{badge}</div>
        <select id={id} name={k} defaultValue={value} className={input}>
          {FONT_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
        <p className="mt-1.5 text-xs text-[#616161]">The hero name keeps its pixel style.</p>
      </div>
    );
  }
  if (colorKeys.includes(k)) {
    return (
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2"><label htmlFor={id} className="text-sm font-medium">{title}</label>{badge}</div>
        <div className="flex items-center gap-3">
          <code className="text-xs text-[#616161]">{value}</code>
          <input id={id} name={k} type="color" defaultValue={value} className="h-9 w-14 cursor-pointer rounded border border-[#c9cccf] bg-white p-1" />
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between"><label htmlFor={id} className="text-sm font-medium">{title}</label>{badge}</div>
      {longKeys.includes(k) ? (
        <textarea id={id} name={k} rows={4} maxLength={500} defaultValue={value} className={input} />
      ) : (
        <input id={id} name={k} maxLength={300} defaultValue={value} className={input} />
      )}
    </div>
  );
}

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string; saved?: string }> }) {
  await requireAdmin();
  const cfg = await getSettings();
  const custom = await customKeys();
  const { tab: tabParam, saved } = await searchParams;
  const tab: TabId = tabs.some((t) => t.id === tabParam) ? (tabParam as TabId) : "brand";
  const shown = groups.filter((g) => g.tab === tab);
  return (
    <>
      <PageHeader
        title="Site settings"
        actions={<>
          <a href="/" target="_blank" rel="noopener noreferrer" className={btnLight}>View site</a>
          <button form="settings-form" type="submit" className={btnDark}>Save</button>
        </>}
      />
      {tab === "contact" && <Card className="mb-5 p-4"><Link className="text-sm font-semibold underline" href="/admin/settings/social-icons">Social Media Icon Manager</Link><p className="mt-1 text-xs text-[#616161]">Update icons, upload official assets and manage display order.</p></Card>}
      {tab === "seo" && <Card className="mb-5 p-4"><Link className="text-sm font-semibold underline" href="/admin/seo">Open Search engine listings for all pages</Link><p className="mt-1 text-xs text-[#616161]">Homepage SEO uses the same saved fields in both screens.</p></Card>}
      {saved && <Notice kind="success">Saved. The site updates within a minute.</Notice>}

      <div className="flex flex-col gap-6 md:flex-row">
        <nav aria-label="Settings sections" className="md:w-56 md:shrink-0">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {tabs.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/admin/settings?tab=${t.id}`}
                  aria-current={tab === t.id ? "page" : undefined}
                  className={`block whitespace-nowrap rounded-lg px-3 py-2 text-sm ${tab === t.id ? "bg-[#1a1d21] font-medium text-white" : "text-[#303030] hover:bg-white"}`}
                >
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 flex-1">
          <SaveForm id="settings-form" action={saveSettings}>
            {shown.map((g) => (
              <Card key={g.title}>
                <CardHeader title={g.title} />
                <div className="space-y-5 p-5">
                  <p className="-mt-1 text-sm text-[#616161]">{g.help}</p>
                  {g.keys.map((k) => <Field key={k} k={k} value={cfg[k]} custom={custom.has(k)} />)}
                </div>
              </Card>
            ))}
            <div className="flex justify-end pb-6"><button type="submit" className={btnDark}>Save settings</button></div>
          </SaveForm>
        </div>
      </div>
    </>
  );
}
