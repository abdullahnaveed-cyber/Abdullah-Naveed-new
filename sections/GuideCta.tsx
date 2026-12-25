import { SiteText } from "@/components/edit/SiteText";
import { Reveal } from "@/components/ui/Reveal";
import { LeadForm } from "@/components/forms/LeadForm";
import { getSettings } from "@/lib/settings";
import { getLeadMagnet } from "@/lib/resources";
import { ResourceGate } from "@/components/resources/ResourceGate";

const spacing = {
  small: "py-8 md:py-12",
  medium: "py-12 md:py-16",
  large: "py-16 md:py-20",
} as const;

export async function GuideCta() {
  const cfg = await getSettings();
  const magnet = await getLeadMagnet().catch(() => null);
  const pad = spacing[cfg.guideSpacing as keyof typeof spacing] ?? spacing.medium;
  return (
    <section aria-labelledby="guide-heading" className={`mx-auto max-w-7xl px-5 md:px-8 ${pad}`}>
      <Reveal className="guide-cta-card grid items-center gap-8 rounded-panel bg-navy p-8 md:grid-cols-[1.05fr_.95fr] text-white shadow-[0_24px_60px_-30px_rgba(53,52,52,.55)] md:p-12">
        <div>
          <h2 id="guide-heading" className="text-3xl font-semibold tracking-tight md:text-4xl"><SiteText name="copy_home_guide_get_the_ai_marketing_starter_guide" /></h2>
          <p className="mt-3 max-w-md text-white/70"><SiteText name="copy_home_guide_a_short_guide_to_using_ai_in_your_marketing_enter_your" /></p>
        </div>
        {magnet ? <div className="rounded-panel bg-white/10 p-5"><ResourceGate id={magnet.id} title={magnet.title} gated={magnet.gated} /></div> : <LeadForm source="guide" variant="guide" label={cfg.copy_home_guide_email_address} cta={cfg.copy_home_guide_send_me_the_guide} success="Thanks — your details are saved. The guide will be emailed to you once it is ready." />}
      </Reveal>
    </section>
  );
}
