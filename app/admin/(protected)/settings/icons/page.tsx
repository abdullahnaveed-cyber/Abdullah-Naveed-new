import Link from 'next/link';
import {requireAdmin} from '@/lib/admin-auth';
import {readIconStudio} from '@/lib/icon-studio-store';
import {ASSET_NAMES,ICON_KEYS,ICON_MAP,assetFor,isIconKey,isScope} from '@/lib/icon-studio-policy';
import {PageHeader,Notice,btnLight} from '@/components/admin/ui';
import {IconStudioEditor} from '@/components/admin/IconStudioEditor';
import {saveIconStudio} from './actions';
export default async function IconStudioPage({searchParams}:{searchParams:Promise<{scope?:string;key?:string;saved?:string;error?:string}>}){
 await requireAdmin();const p=await searchParams;const scope=isScope(p.scope)?p.scope:'public';const key=isIconKey(p.key)?p.key:'Search';let settings;
 try{settings=await readIconStudio(true);}catch{return <><PageHeader title="Icon Studio"/><Notice kind="error">Cannot read icon settings. Check Firebase connectivity before editing.</Notice></>;}
 const coverage=ICON_KEYS.filter(k=>assetFor(ICON_MAP[k],scope==='public'?'bold-duotone':'line-duotone')).length;
 return <><PageHeader title="Icon Studio" crumb={{label:'Site settings',href:'/admin/settings'}} actions={<Link href="/admin/settings/social-icons" className={btnLight}>Social brand icons</Link>}/>{p.saved&&<Notice kind="success">Icon appearance saved and site cache revalidated.</Notice>}{p.error&&<Notice kind="error">{p.error==='database'?'Settings could not be saved. Check Firebase.':'Check the selected icon and appearance values.'}</Notice>}{coverage<ICON_KEYS.length&&<div role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Local Solar assets: {ASSET_NAMES.length}; default coverage for this scope: {coverage}/{ICON_KEYS.length} keys. Missing icons use the existing Font Awesome glyph. See the build log for the asset-generation result.</div>}<IconStudioEditor key={`${scope}-${key}-${JSON.stringify(settings[scope])}`} settings={settings} scope={scope} initialKey={key} save={saveIconStudio}/></>;
}
