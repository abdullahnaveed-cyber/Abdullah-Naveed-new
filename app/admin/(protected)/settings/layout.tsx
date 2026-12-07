import type {ReactNode} from 'react';
import Link from 'next/link';
export default function SettingsLayout({children}:{children:ReactNode}){
  return <><div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5e5e8] bg-white p-4"><div><p className="text-sm font-semibold text-[#1a1d21]">Website appearance &amp; motion</p><p className="mt-1 text-xs text-[#616161]">Manage the global public animation system separately from your content and icon settings.</p></div><Link href="/admin/settings/animations" className="inline-flex min-h-10 items-center rounded-lg border border-[#c9cccf] px-3 py-2 text-sm font-semibold text-[#1a1d21] hover:bg-[#f6f6f7]">Animation Studio →</Link></div>{children}</>;
}
