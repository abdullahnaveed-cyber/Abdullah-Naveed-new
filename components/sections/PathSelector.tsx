import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { getSettings, type SettingsKey } from "@/lib/settings";

const hrefs = [
  { href: "/contact?topic=consulting", cta: "path-consulting" },
  { href: "/contact?topic=enroll", cta: "path-training" },
  { href: "/contact?topic=hiring", cta: "path-hire" },
];

export async function PathSelector() {
  const cfg = await getSettings();
  const paths = hrefs.map((h, i) => ({
    ...h,
    title: cfg[`path${i + 1}Title` as SettingsKey],
    hint: cfg[`path${i + 1}Hint` as SettingsKey],
  }));
  return (
    <section aria-labelledby="paths-heading" className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-22">
      <h2 id="paths-heading" className="mb-8 text-2xl font-semibold tracking-tight md:text-3xl"><SiteText name="copy_home_paths_what_brings_you_here" /></h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {paths.map((p) => (
          <li key={p.href}>
            <Link
              href={p.href}
              data-cta={p.cta}
              className="group flex h-full min-h-[220px] flex-col gap-10 rounded-panel bg-card p-6 transition duration-300 hover:-translate-y-1 hover:bg-brand/25 hover:shadow-[0_18px_40px_-20px_rgba(15,17,21,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:p-8"
            >
              <span className="grid h-11 w-11 place-items-center rounded-full bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                <SmartIcon title={p.title} secondary={p.hint} context="path" size={22}/>
              </span>
              <span>
                <span className="block text-xl font-semibold leading-tight tracking-tight md:min-h-[4rem] md:text-2xl">{p.title}</span>
                <span className="mt-2 block text-sm text-muted">{p.hint}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
