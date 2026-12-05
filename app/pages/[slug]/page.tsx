import {notFound} from 'next/navigation';
import {getDynamicPage} from '@/lib/dynamic-page-store';
import {dynamicMetadata} from '@/lib/dynamic-page-seo';
import {PageBody} from '@/components/page-studio/PageBody';
export const dynamic='force-dynamic';
async function load(slug:string){if(['privacy','terms'].includes(slug))return null;return getDynamicPage(slug);}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const p=await load((await params).slug);return p?dynamicMetadata(p):{robots:{index:false,follow:false}};}
export default async function Page({params}:{params:Promise<{slug:string}>}){const p=await load((await params).slug);if(!p)notFound();return <PageBody page={p}/>;}
