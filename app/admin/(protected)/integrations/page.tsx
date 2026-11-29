import { requireAdmin } from "@/lib/admin-auth";
import { getSettings, type SettingsKey } from "@/lib/settings";
import { SaveForm } from "@/components/admin/SaveForm";
import { Badge, Card, CardHeader, Notice, PageHeader, btnDark, btnLight, input } from "@/components/admin/ui";
import { saveIntegrations } from "./actions";

type Integration = {
  title: string;
  what: string;
  field: { key: SettingsKey; label: string; placeholder: string; help: string };
  test: string;
};

const sections: { title: string; intro: string; items: Integration[] }[] = [
  {
    title: "Tracking",
    intro: "Connect the tools that measure visitors and ads. Paste the ID here and it is added to every page.",
    items: [
      {
        title: "Google Tag Manager",
        what: "Runs all your tracking tags from one place. Recommended: add Google Analytics and Google Ads inside it instead of adding each one separately.",
        field: { key: "gtmId", label: "Container ID", placeholder: "GTM-XXXXXXX", help: "Tag Manager → your container. The ID is shown at the top." },
        test: "In Tag Manager, click Preview, then open the site.",
      },
      {
        title: "Google Analytics 4",
        what: "Visitor and page reports. Only fill this if you don't use Tag Manager.",
        field: { key: "ga4Id", label: "Measurement ID", placeholder: "G-XXXXXXXXXX", help: "Analytics → Admin → Data streams → your website stream." },
        test: "In Analytics, open Realtime. You should appear as a visitor.",
      },
      {
        title: "Meta Pixel",
        what: "Tracks visits and conversions for Facebook and Instagram ads.",
        field: { key: "metaPixelId", label: "Pixel ID", placeholder: "123456789012345", help: "Meta Events Manager → Data sources → your pixel." },
        test: "Install the Meta Pixel Helper Chrome extension and open the site.",
      },
    ],
  },
  {
    title: "Verification",
    intro: "Prove to Google and Meta that you own this website.",
    items: [
      {
        title: "Google Search Console",
        what: "Lets Google index the site and show you search data.",
        field: { key: "googleVerification", label: "Verification code", placeholder: "abc123XYZ…", help: "Search Console → Settings → Ownership verification → HTML tag. Copy only the value inside content=\"…\"." },
        test: "In Search Console, click Verify. It can take a few minutes.",
      },
      {
        title: "Meta domain verification",
        what: "Connects this domain to Meta Business Manager.",
        field: { key: "metaVerification", label: "Verification code", placeholder: "abc123XYZ…", help: "Meta Business Settings → Brand safety → Domains → Add → meta tag." },
        test: "In Meta Business Settings, click Verify.",
      },
    ],
  },
];

export default async function IntegrationsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireAdmin();
  const cfg = await getSettings();
  const { error, saved } = await searchParams;
  return (
    <>
      <PageHeader
        title="Integrations"
        actions={<>
          <a href="/" target="_blank" rel="noopener noreferrer" className={btnLight}>View site</a>
          <button form="integrations-form" type="submit" className={btnDark}>Save</button>
        </>}
      />
      {saved && <Notice kind="success">Saved. Changes appear on the site within a minute.</Notice>}

      <SaveForm id="integrations-form" action={saveIntegrations}>
        {sections.map((s) => (
          <section key={s.title} className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-[#1a1d21]">{s.title}</h2>
              <p className="text-sm text-[#616161]">{s.intro}</p>
            </div>
            {s.items.map((it) => {
              const connected = !!cfg[it.field.key];
              const id = `i-${it.field.key}`;
              return (
                <Card key={it.field.key}>
                  <CardHeader title={it.title} action={<Badge tone={connected ? "success" : "neutral"}>{connected ? "Connected" : "Not connected"}</Badge>} />
                  <div className="space-y-4 p-5">
                    <p className="text-sm text-[#616161]">{it.what}</p>
                    <div>
                      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{it.field.label}</label>
                      <input id={id} name={it.field.key} defaultValue={cfg[it.field.key]} placeholder={it.field.placeholder} maxLength={120} className={input} />
                      <p className="mt-1.5 text-xs text-[#616161]">{it.field.help}</p>
                    </div>
                    <p className="rounded-lg bg-[#f6f6f7] px-3 py-2 text-xs text-[#303030]"><span className="font-medium">How to test:</span> {it.test}</p>
                  </div>
                </Card>
              );
            })}
          </section>
        ))}
        <div className="flex justify-end pb-6"><button type="submit" className={btnDark}>Save integrations</button></div>
      </SaveForm>
    </>
  );
}
