import type { IntegrationId } from "./integration-config";
export const nativeApps: {id:IntegrationId;name:string;category:string;description:string;mark:string;color:string;docs:string}[] = [
{id:'gtm',name:'Google Tag Manager',category:'Analytics',description:'Manage tags and conversions from one container.',mark:'GTM',color:'#1769d1',docs:'https://tagmanager.google.com/'},
{id:'ga4',name:'Google Analytics 4',category:'Analytics',description:'Measure traffic and conversions.',mark:'GA',color:'#b85c00',docs:'https://analytics.google.com/'},
{id:'meta',name:'Meta Pixel',category:'Analytics',description:'Track advertising and lead events.',mark:'M',color:'#0866ff',docs:'https://www.facebook.com/events_manager2/'},
{id:'clarity',name:'Microsoft Clarity',category:'Analytics',description:'Heatmaps and session recordings.',mark:'Cl',color:'#6554c0',docs:'https://clarity.microsoft.com/'},
{id:'google',name:'Google Search Console',category:'SEO',description:'Verify ownership and monitor search performance.',mark:'G',color:'#1769d1',docs:'https://search.google.com/search-console/'},
{id:'domain',name:'Meta domain verification',category:'SEO',description:'Verify your domain in Meta Business.',mark:'M',color:'#0866ff',docs:'https://business.facebook.com/'},
{id:'chat',name:'Claude AI Assistant',category:'AI',description:'Manage the website chatbot and model.',mark:'AI',color:'#a55c39',docs:'https://console.anthropic.com/'},
{id:'blog',name:'AI Blog Automation',category:'AI',description:'Generate unpublished articles for review.',mark:'B',color:'#6554c0',docs:'https://vercel.com/dashboard'},
{id:'email',name:'Resend Email',category:'Communication',description:'Email notifications for incoming leads.',mark:'R',color:'#303030',docs:'https://resend.com/'},
{id:'whatsapp',name:'WhatsApp Cloud API',category:'Communication',description:'Approved template alerts for course enquiries.',mark:'W',color:'#087b48',docs:'https://developers.facebook.com/'},
{id:'calendar',name:'Booking Calendar',category:'Business',description:'Manage website appointments or an external consultation calendar.',mark:'Cal',color:'#1769d1',docs:'https://calendly.com/'},
{id:'maps',name:'Google Maps',category:'Business',description:'Office location and directions.',mark:'Map',color:'#087b48',docs:'https://maps.google.com/'},
{id:'firebase',name:'Firebase',category:'Infrastructure',description:'Firestore and admin authentication.',mark:'F',color:'#b85c00',docs:'https://console.firebase.google.com/'},
{id:'vercel',name:'Vercel',category:'Infrastructure',description:'Hosting and cron scheduling.',mark:'▲',color:'#303030',docs:'https://vercel.com/dashboard'},
];

export type DiscoveryApp = {name:string; category:string; description:string; keywords:string; href:string; nativeId?:IntegrationId; mark:string; color:string};
const aliases:Partial<Record<IntegrationId,string>>={gtm:'tracking tags advertising',ga4:'google analytics traffic reports statistics',meta:'facebook instagram ads pixel',clarity:'heatmap recordings analytics',google:'gsc seo search console verification',domain:'facebook verification',chat:'anthropic claude chatbot ai assistant',blog:'automatic blog ai articles',email:'resend smtp transactional mail',whatsapp:'whatsapp business messages alerts',calendar:'calendly cal.com microsoft bookings appointment scheduler external google booking page',maps:'google map location',firebase:'firestore database auth',vercel:'deployment hosting cron'};
const discovery = [
 ['Google Calendar API','Business','Calendar synchronization, busy times and meeting invitations. Requires OAuth connector.','google meet scheduling calendly alternative calendar appointments','https://developers.google.com/workspace/calendar/api/guides/overview'],
 ['Bing Webmaster Tools','SEO','Verification file upload is supported; reporting connection is not implemented.','bing indexnow microsoft search verification','https://www.bing.com/webmasters/'],
 ['Google Analytics Data API','Analytics','Reporting integration for the future analytics dashboard.','ga4 analytics reports visitors','https://developers.google.com/analytics/devguides/reporting/data/v1'],
 ['Google Search Console API','SEO','Search performance reporting and inspection connector.','gsc seo clicks impressions','https://developers.google.com/webmaster-tools'],
 ['IndexNow','SEO','Notify participating search engines when public URLs change.','bing seo indexing','https://www.indexnow.org/'],
 ['PageSpeed Insights','SEO','Page performance diagnostics.','lighthouse core web vitals sxo speed','https://developers.google.com/speed/docs/insights/v5/get-started'],
 ['Yoast SEO','SEO','WordPress plugin; use the native SEO listings or request missing capabilities.','wordpress search engine seo sitemap schema','https://wordpress.org/plugins/wordpress-seo/'],
 ['Rank Math','SEO','WordPress plugin; not installable into this Next.js website.','wordpress seo schema rankmath','https://wordpress.org/plugins/seo-by-rank-math/'],
 ['Mailchimp','Communication','Subscriber and campaign connector candidate.','email newsletter marketing automation','https://mailchimp.com/developer/'],
 ['Brevo','Communication','Email campaign and contact connector candidate.','sendinblue smtp newsletter','https://developers.brevo.com/'],
 ['HubSpot','Business','CRM and lead synchronization candidate.','crm contacts leads pipeline','https://developers.hubspot.com/'],
 ['Zapier','Automation','Workflow automation connector candidate.','webhooks zap workflows','https://zapier.com/'],
 ['Make','Automation','Workflow automation connector candidate.','integromat webhook workflows','https://www.make.com/'],
 ['n8n','Automation','Workflow and webhook connector candidate.','automation api workflow','https://n8n.io/'],
 ['Google Sheets','Business','Export leads and reports to spreadsheets. Connector required.','spreadsheet sheets export','https://developers.google.com/workspace/sheets/api/guides/concepts'],
 ['Microsoft Clarity API','Analytics','Reporting connector candidate; tracking is already supported separately.','heatmap analytics reporting','https://clarity.microsoft.com/'],
 ['Cloudinary','Infrastructure','Media asset storage and optimization candidate.','images video media cdn files','https://cloudinary.com/documentation'],
 ['Google Cloud Storage','Infrastructure','Storage candidate for reusable media assets.','firebase storage images files media backup','https://cloud.google.com/storage/docs'],
 ['Sentry','Infrastructure','Application error monitoring candidate.','errors logs performance nextjs','https://docs.sentry.io/platforms/javascript/guides/nextjs/'],
 ['Cloudflare Turnstile','Infrastructure','Form bot protection candidate.','captcha spam security','https://developers.cloudflare.com/turnstile/'],
 ['OpenAI API','AI','Alternative AI model provider; connector required.','chatgpt open ai chatbot','https://platform.openai.com/docs/overview'],
 ['Google Gemini API','AI','Alternative AI model provider; connector required.','gemini google ai chatbot','https://ai.google.dev/'],
 ['Stripe','Business','Payment connector candidate; account eligibility must be checked.','payments checkout invoices','https://docs.stripe.com/'],
 ['Shopify','Business','Commerce connector candidate; Shopify apps require a Shopify store.','store ecommerce products orders','https://shopify.dev/docs'],
 ['Tawk.to','Communication','Live chat connector candidate.','support livechat widget','https://www.tawk.to/'],
 ['Hotjar','Analytics','Behavior analytics connector candidate.','heatmap recordings','https://www.hotjar.com/'],
 ['LinkedIn Insight Tag','Analytics','Advertising conversion connector candidate.','linkedin ads tracking pixel','https://business.linkedin.com/marketing-solutions/insight-tag'],
 ['TikTok Pixel','Analytics','Advertising conversion connector candidate.','tiktok ads tracking pixel','https://ads.tiktok.com/'],
] as const;
export const catalog:DiscoveryApp[]=[...nativeApps.map(a=>({name:a.name,category:a.category,description:a.description,keywords:aliases[a.id]||'',href:a.docs,nativeId:a.id,mark:a.mark,color:a.color})),...discovery.map(([name,category,description,keywords,href])=>({name,category,description,keywords,href,mark:name.slice(0,2).toUpperCase(),color:'#525866'}))];
export const appCategories=['All',...new Set(catalog.map(a=>a.category))];
export function cleanSearch(value:unknown){return typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,100):'';}
export function findApps(query:string,category='All',mode='all'){
 const words=cleanSearch(query).toLowerCase().split(' ').filter(Boolean);
 return catalog.filter(a=>(category==='All'||a.category===category)&&(mode==='all'||(mode==='native'?!!a.nativeId:!a.nativeId))&&words.every(w=>`${a.name} ${a.category} ${a.description} ${a.keywords}`.toLowerCase().includes(w)));
}
export function pluginRequestName(value:unknown){if(typeof value!=='string')return '';const name=value.trim().replace(/\s+/g,' ');return name.length>=2&&name.length<=100&&/^[\p{L}\p{N} ._&+()'/-]+$/u.test(name)?name:'';}
