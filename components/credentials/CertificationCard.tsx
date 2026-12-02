import { SiteText } from "@/components/edit/SiteText";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { ArrowUpRight } from "@/components/icons/FilledIcons";
import type { Certification } from "@/lib/profile-data";
import { activityDate, publicHttps, publicImage } from "@/lib/activities";

export function CertificationCard({ item }: { item: Certification }) {
  const image = publicImage(item.image);
  const logo = publicImage(item.issuerLogo);
  const link = publicHttps(item.link);
  return (
    <li className="flex h-full flex-col rounded-panel bg-card p-5 md:p-6">
      {image ? <details className="mb-4 rounded-card bg-page p-2">
        <summary className="cursor-pointer list-none text-center text-xs text-brand-dark [&::-webkit-details-marker]:hidden">
          <img src={image} alt={`${item.title} certificate`} loading="lazy" className="mb-2 aspect-[4/3] w-full rounded-card object-contain" /><SiteText name="copy_about_certification_card_view_full_certificate" /></summary>
        <img src={image} alt={`${item.title} full certificate`} loading="lazy" className="mt-3 w-full object-contain" />
      </details> : <span className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-brand/10 text-brand"><SmartIcon title={item.title} context="certification" fields={item} size={22}/></span>}
      <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
      {(logo || item.issuer) && <div className="mt-2 flex items-center gap-2 text-sm text-muted">{logo && <img src={logo} alt="" loading="lazy" className="h-8 w-8 object-contain" />}{item.issuer}</div>}
      {(item.issueDate || item.year) && <p className="mt-2 text-sm text-muted"><SiteText name="copy_about_certification_card_issued" />{" "}{item.issueDate ? activityDate(item.issueDate) : item.year}</p>}
      {item.credentialId && <p className="mt-1 break-all text-sm text-muted"><SiteText name="copy_about_certification_card_credential_id" />{" "}{item.credentialId}</p>}
      {item.details.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">{item.details.map((d,i) => <li key={i}>{d}</li>)}</ul>}
      {link && <a href={link} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-brand-dark hover:underline"><SiteText name="copy_about_certification_card_view_credential" />{" "}<ArrowUpRight size={15} aria-hidden="true" /></a>}
    </li>
  );
}
