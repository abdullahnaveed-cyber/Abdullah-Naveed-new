import { SiteText } from "@/components/edit/SiteText";
import { SmartIcon } from "@/components/icons/SmartIcon";
import { ArrowUpRight } from "@/components/icons/FilledIcons";
import type { Certification } from "@/lib/profile-data";
import { activityDate, publicImage } from "@/lib/activities";
import { getSettings } from "@/lib/settings";
import { safeIconUrl } from "@/lib/smart-icons";
import { credentialVerification } from "@/lib/credential-verification";
import { CertificateViewer } from "./CertificateViewer";

export async function CertificationCard({ item }: { item: Certification }) {
  const image = publicImage(item.image);
  const issuerLogo = publicImage(item.issuerLogo);
  const verification = credentialVerification(item.issuer, item.credentialId, item.link);
  const cfg = await getSettings();
  const logo = safeIconUrl(cfg.logoImage) || safeIconUrl(cfg.footerLogoImage);
  return (
    <li className="flex h-full flex-col rounded-panel bg-card p-5 md:p-6">
      {image ? <CertificateViewer image={image} title={item.title} issuer={item.issuer} credentialId={item.credentialId} logo={logo} verification={verification}/> : <span data-icon-badge="true" className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-brand/10 text-brand"><SmartIcon title={item.title} context="certification" fields={item} size={22}/></span>}
      <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
      {(issuerLogo || item.issuer) && <div className="mt-2 flex items-center gap-2 text-sm text-muted">{issuerLogo && <img decoding="async" src={issuerLogo} alt="" loading="lazy" className="h-8 w-8 object-contain" />}{item.issuer}</div>}
      {(item.issueDate || item.year) && <p className="mt-2 text-sm text-muted"><SiteText name="copy_about_certification_card_issued" />{" "}{item.issueDate ? activityDate(item.issueDate) : item.year}</p>}
      {item.credentialId && <p className="mt-1 break-all text-sm text-muted"><SiteText name="copy_about_certification_card_credential_id" />{" "}{item.credentialId}</p>}
      {item.details.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">{item.details.map((d,i) => <li key={i}>{d}</li>)}</ul>}
      {verification && <a href={verification.href} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-brand-dark hover:underline">{verification.coursera?'Verify on Coursera':<SiteText name="copy_about_certification_card_view_credential" />}{" "}<ArrowUpRight size={15} aria-hidden="true" /></a>}
    </li>
  );
}
