import {buildMetadata} from '@/lib/seo';
import {NOINDEX} from '@/data/site';
import {pagePath,type PageContent} from './dynamic-page-policy';
export function dynamicMetadata(page:PageContent){const m=buildMetadata({title:page.seoTitle||page.title,description:page.description||undefined,path:pagePath(page.slug)});return {...m,robots:{index:!NOINDEX&&!page.noindex,follow:!NOINDEX}};}
