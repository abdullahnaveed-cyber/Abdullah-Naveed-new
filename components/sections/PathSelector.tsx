import { SiteText } from "@/components/edit/SiteText";
import Link from "next/link";
import { PathCardIcon } from "./PathCardIcon";
import { getSettings, type SettingsKey } from "@/lib/settings";
import { Reveal } from "@/components/ui/Reveal";

const hrefs = [
  { href: "/contact?topic=consulting", cta: "path-consulting" },
  { href: "/apply", cta: "path-training" },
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
    <section aria-labelledby="paths-heading" className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
      <h2 id="paths-heading" className="mb-8 text-2xl font-semibold tracking-tight md:text-3xl"><SiteText name="copy_home_paths_what_brings_you_here" /></h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {paths.map((p, i) => (
          <li key={p.href}><Reveal delay={i * 110} className="h-full">
            <Link
              href={p.href}
              data-cta={p.cta}
              className="group flex h-full min-h-[220px] flex-col gap-10 rounded-panel bg-card p-6 transition duration-300 hover:-translate-y-1 hover:bg-brand/25 hover:shadow-[0_18px_40px_-20px_rgba(15,17,21,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:p-8"
            >
              <PathCardIcon title={p.title} hint={p.hint} cta={p.cta}/>
              <span>
                <span className="block text-xl font-semibold leading-tight tracking-tight md:min-h-[4rem] md:text-2xl">{p.title}</span>
                <span className="mt-2 block text-sm text-muted">{p.hint}</span>
              </span>
            </Link></Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
