import { getSettings, type SettingsKey } from "@/lib/settings";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";

export async function About() {
  const cfg = await getSettings();
  const stats = [1, 2, 3, 4]
    .map((i) => ({
      value: cfg[`stat${i}Value` as SettingsKey],
      label: cfg[`stat${i}Label` as SettingsKey],
    }))
    .filter((s) => s.value && s.label);

  return (
    <section aria-labelledby="about-heading" className="bg-[#eceef4]">
      <div className="w-full px-5 py-8 md:px-8 md:py-10">
        <Reveal>
          <h2
            id="about-heading"
            className="flex items-center gap-4 font-semibold tracking-tight"
            style={{ fontSize: "clamp(2.25rem, 4vw, 3rem)", lineHeight: 1.1 }}
          >
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
            About Us
          </h2>

          <p
            className="mt-4 w-full font-medium tracking-tight"
            style={{ fontSize: "clamp(1.125rem, 2vw, 1.75rem)", lineHeight: 1.4 }}
          >
            {cfg.aboutLead}
            <span className="text-[#cc991d]">{cfg.aboutRest}</span>
          </p>

          {stats.length > 0 && (
            <dl className="mt-6 grid w-full grid-cols-2 gap-6 md:flex md:justify-between md:gap-10">
              {stats.map((s) => (
                <div key={s.label}>
                  <dd className="text-xl font-medium tracking-tight md:text-2xl lg:text-3xl">
                    <CountUp value={s.value} />
                  </dd>
                  <dt className="mt-1 text-xs text-muted md:text-sm">{s.label}</dt>
                </div>
              ))}
            </dl>
          )}
        </Reveal>
      </div>
    </section>
  );
}
