import { getSettings } from '@/lib/settings';
import { safeIconUrl } from '@/lib/smart-icons';
import { WatermarkedImage } from './WatermarkedImage';
import type { ComponentProps } from 'react';

export async function PortfolioImage(props: Omit<ComponentProps<typeof WatermarkedImage>, 'logo' | 'kind'>) {
  const cfg = await getSettings();
  const logo = safeIconUrl(cfg.logoImage) || safeIconUrl(cfg.footerLogoImage);
  return <WatermarkedImage {...props} logo={logo} kind="portfolio" />;
}
