import Link from 'next/link';
import {requireAdmin} from '@/lib/admin-auth';
import {readIconStudio} from '@/lib/icon-studio-store';
import {ASSET_NAMES,ICON_KEYS,ICON_MAP,assetFor,isIconKey,isScope,isPage,lockedArtwork} from '@/lib/icon-studio-policy';
import {PageHeader,Notice,btnLight} from '@/components/admin/ui';
import {IconStudioEditor} from '@/components/admin/IconStudioEditor';
import {saveIconStudio} from './actions';
export default async function IconStudioPage({searchParams}:{searchParams:Promise<{scope?:string;key?:string;page?:string;saved?:string;error?:string}>}){
 await requireAdmin();const p=await searchParams;const scope=isScope(p.scope)?p.scope:'public';const key=isIconKey(p.key)?p.key:'Search';const page=isPage(scope,p.page)?p.page:undefined;let settings;
 try{settings=await readIconStudio(true);}catch{return <><PageHeader title="Icon Studio"/><Notice kind="error">Cannot read icon settings. Check Firebase connectivity before editing.</Notice></>;}
 const standard=ICON_KEYS.filter(k=>!lockedArtwork(k));const coverage=standard.filter(k=>assetFor(ICON_MAP[k],scope==='public'?'bold-duotone':'line-duotone')).length;
 return <><PageHeader title="Icon Studio" crumb={{label:'Site settings',href:'/admin/settings'}} actions={<Link href="/admin/settings/social-icons" className={btnLight}>Social logo artwork & links</Link>}/>{p.saved&&<Notice kind="success">Icon appearance saved and site cache revalidated.</Notice>}{p.error&&<Notice kind="error">{p.error==='database'?'Settings could not be saved. Check Firebase.':'Check the selected icon and appearance values.'}</Notice>}{coverage<standard.length&&<div role="status" className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Local Solar assets: {ASSET_NAMES.length}; default interface coverage: {coverage}/{standard.length}. Missing artwork uses the existing safe fallback. Brand logos and rating states have dedicated artwork rules.</div>}<IconStudioEditor key={`${scope}-${page??'all'}-${key}-${JSON.stringify(settings[scope])}`} settings={settings} scope={scope} initialKey={key} page={page} save={saveIconStudio}/></>;
}
