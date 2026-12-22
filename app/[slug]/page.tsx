import {notFound} from 'next/navigation';
import {getDynamicPage} from '@/lib/dynamic-page-store';
import {dynamicMetadata} from '@/lib/dynamic-page-seo';
import {canCreateSlug,legalSlug} from '@/lib/dynamic-page-policy';
import {PageBody} from '@/components/page-studio/PageBody';
export const dynamic='force-dynamic';
async function load(slug:string){if(!canCreateSlug(slug)||legalSlug(slug))return null;return getDynamicPage(slug);}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const page=await load((await params).slug);return page?dynamicMetadata(page):{title:'Page not found | Abdullah Naveed',robots:{index:false,follow:false}};}
export default async function DynamicPage({params}:{params:Promise<{slug:string}>}){const page=await load((await params).slug);if(!page)notFound();return <PageBody page={page}/>;}
