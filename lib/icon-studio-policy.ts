import iconMap from './solar-icon-map.json';
import manifest from './solar-manifest.json';
import extra from './solar-extra-icons.json';
// Brand artwork is not replaced with an unrelated Solar symbol. Its appearance still uses Studio.
export const BRAND_KEYS = {youtube:'SocialYouTube',whatsapp:'SocialWhatsApp',facebook:'SocialFacebook',instagram:'SocialInstagram',linkedin:'SocialLinkedIn',x:'SocialX',tiktok:'SocialTikTok',github:'SocialGitHub'} as const;
export const ICON_MAP = {...iconMap, SocialYouTube:'YouTube', SocialWhatsApp:'WhatsApp', SocialFacebook:'Facebook', SocialInstagram:'Instagram', SocialLinkedIn:'LinkedIn', SocialX:'X', SocialTikTok:'TikTok', SocialGitHub:'GitHub'};
export type IconKey=keyof typeof ICON_MAP;
export type IconScope='public'|'admin';
export const ICON_KEYS=Object.keys(ICON_MAP) as IconKey[];
export const ICON_STYLES=['bold-duotone','line-duotone','bold','linear','outline','broken','legacy'] as const;
export type IconStyle=typeof ICON_STYLES[number];
export const ICON_MOTIONS=['none','lift','scale'] as const;
export type IconMotion=typeof ICON_MOTIONS[number];
export const PUBLIC_PAGES=['home','about','consulting','work-with-me','services','training','blog','activities','contact','profit-calculator','search','newsletter','testimonials','cv','faq','legal','dynamic-pages'] as const;
export const ADMIN_PAGES=['dashboard','services','courses','posts','work','activities','pages','content','appointments','leads','profit-calculator','automation','seo','settings','other'] as const;
export type IconPage=typeof PUBLIC_PAGES[number]|typeof ADMIN_PAGES[number];
export const pagesFor=(scope:IconScope):readonly IconPage[]=>scope==='public'?PUBLIC_PAGES:ADMIN_PAGES;
export type IconOverride={name?:string;style?:IconStyle;color?:string;size?:number;motion?:IconMotion;hoverColor?:string};
export type IconTheme={style:IconStyle;color?:string;size?:number;motion:IconMotion;hoverColor?:string;overrides:Partial<Record<IconKey,IconOverride>>;pages?:Partial<Record<IconPage,Partial<Record<IconKey,IconOverride>>>>};
export type IconStudioSettings=Record<IconScope,IconTheme>;
const available=new Set(manifest);
const knownNames=new Set([...Object.values(iconMap),...extra,...manifest.map(n=>n.replace(/-(bold-duotone|line-duotone|bold|linear|outline|broken)$/,''))]);
export const ASSET_NAMES=manifest.slice().sort();
export const LIBRARY_NAMES=[...new Set(manifest.map(n=>n.replace(/-(bold-duotone|line-duotone|bold|linear|outline|broken)$/,'')))].sort();
export const defaultTheme=(scope:IconScope):IconTheme=>({style:scope==='public'?'bold-duotone':'line-duotone',motion:'none',overrides:{}});
export const defaultStudio=():IconStudioSettings=>({public:defaultTheme('public'),admin:defaultTheme('admin')});
const isObject=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export const isScope=(v:unknown):v is IconScope=>v==='public'||v==='admin';
export const isIconKey=(v:unknown):v is IconKey=>typeof v==='string'&&Object.hasOwn(ICON_MAP,v);
export const isPage=(scope:IconScope,v:unknown):v is IconPage=>typeof v==='string'&&(pagesFor(scope) as readonly string[]).includes(v);
export const isStyle=(v:unknown):v is IconStyle=>typeof v==='string'&&(ICON_STYLES as readonly string[]).includes(v);
export const isMotion=(v:unknown):v is IconMotion=>typeof v==='string'&&(ICON_MOTIONS as readonly string[]).includes(v);
export const isColor=(v:unknown):v is string=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v);
export const isSize=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=12&&v<=48;
export const isName=(v:unknown):v is string=>typeof v==='string'&&v.length<=80&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)&&knownNames.has(v);
export const isBrandKey=(key:IconKey)=>Object.values(BRAND_KEYS).some(v=>v===key);
export const isRatingKey=(key:IconKey)=>key==='StarFilled'||key==='StarEmpty';
export const lockedArtwork=(key:IconKey)=>isBrandKey(key)||isRatingKey(key);
function cleanOverride(raw:unknown,key?:IconKey):IconOverride {
 if(!isObject(raw))return {};const out:IconOverride={};
 if(!key||!lockedArtwork(key)){if(isName(raw.name))out.name=raw.name;if(isStyle(raw.style))out.style=raw.style;}
 if(isColor(raw.color))out.color=raw.color;if(isColor(raw.hoverColor))out.hoverColor=raw.hoverColor;if(isSize(raw.size))out.size=raw.size;if(isMotion(raw.motion))out.motion=raw.motion;return out;
}
function cleanRules(raw:unknown):IconTheme['overrides'] {const out:IconTheme['overrides']={};if(isObject(raw))for(const key of ICON_KEYS){const rule=cleanOverride(raw[key],key);if(Object.keys(rule).length)out[key]=rule;}return out;}
export function readStudio(raw:unknown):IconStudioSettings {
 const result=defaultStudio();if(!isObject(raw))return result;
 for(const scope of ['public','admin'] as const){const part=raw[scope];if(!isObject(part))continue;const theme=result[scope];if(isStyle(part.style))theme.style=part.style;if(isColor(part.color))theme.color=part.color;if(isColor(part.hoverColor))theme.hoverColor=part.hoverColor;if(isSize(part.size))theme.size=part.size;if(isMotion(part.motion))theme.motion=part.motion;theme.overrides=cleanRules(part.overrides);
 if(isObject(part.pages)){const pages:NonNullable<IconTheme['pages']>={};for(const page of pagesFor(scope)){const rules=cleanRules(part.pages[page]);if(Object.keys(rules).length)pages[page]=rules;}if(Object.keys(pages).length)theme.pages=pages;}}
 return result;
}
export function pageForPath(path:string,scope:IconScope):IconPage {
 const parts=path.split('/').filter(Boolean);const first=parts[0]??'home';
 if(scope==='public') {if(['privacy','privacy-policy','terms','terms-of-use'].includes(first))return 'legal';return isPage('public',first)&&first!=='dynamic-pages'?first:'dynamic-pages';}
 const section=parts[1]??'dashboard';if(section==='content'||section==='content-tools'){const collection=parts[2]??'';return isPage('admin',collection)&&['services','courses','posts','work','activities','pages'].includes(collection)?collection:'content';}
 if(section==='page-studio')return 'pages';return isPage('admin',section)?section:'other';
}
export function themeForPage(theme:IconTheme,page:IconPage):IconTheme {
 const rules=theme.pages?.[page];if(!rules)return theme;
 const overrides={...theme.overrides};for(const key of ICON_KEYS){const local=rules[key];if(local)overrides[key]={...overrides[key],...local};}return {...theme,overrides};
}
export function assetFor(name:string,style:IconStyle):string|null {const id=`${name}-${style}`;return style!=='legacy'&&available.has(id)?id:null;}
export function resolveStudioIcon(theme:IconTheme,key:IconKey){
 const rule=theme.overrides[key]??{};const style=rule.style??theme.style;
 const asset=isBrandKey(key)?null:isRatingKey(key)?(style==='legacy'?null:assetFor('star',key==='StarEmpty'?'outline':'bold')):assetFor(rule.name??ICON_MAP[key],style);
 const hoverColor=rule.hoverColor??theme.hoverColor;
 return {asset,color:rule.color??theme.color,size:rule.size??theme.size,motion:rule.motion??theme.motion,...(hoverColor?{hoverColor}:{})};
}
export function parseIconForm(form:FormData):{scope:IconScope;key:IconKey|null;page?:IconPage;reset:boolean;value:IconOverride}|null {
 const scope=form.get('scope'),target=form.get('key');if(!isScope(scope)||!(target==='global'||isIconKey(target)))return null;
 const pageRaw=form.get('page');const page=pageRaw===null||pageRaw===''?undefined:pageRaw;if(page!==undefined&&!isPage(scope,page))return null;
 const key=target==='global'?null:target;if(page&&!key)return null;
 const reset=form.get('reset')==='1';if(reset)return {scope,key,...(page?{page}:{}),reset,value:{}};
 const name=form.get('name')??'',style=form.get('style')??'',color=form.get('color')??'',hoverColor=form.get('hoverColor')??'',size=form.get('size')??'',motion=form.get('motion')??'';
 if((key&&name!==''&&!isName(name))||(!key&&name!==''))return null;
 if(key&&lockedArtwork(key)&&(name!==''||style!==''))return null;
 if((style!==''&&!isStyle(style))||(!key&&!isStyle(style)))return null;
 if(color!==''&&!isColor(color)||hoverColor!==''&&!isColor(hoverColor))return null;
 if(size!==''&&(typeof size!=='string'||!/^\d{2}$/.test(size)||!isSize(Number(size))))return null;
 if((motion!==''&&!isMotion(motion))||(!key&&!isMotion(motion)))return null;
 const value:IconOverride={};if(key&&isName(name))value.name=name;if(isStyle(style))value.style=style;if(isColor(color))value.color=color;if(isColor(hoverColor))value.hoverColor=hoverColor;if(size!=='')value.size=Number(size);if(isMotion(motion))value.motion=motion;
 return {scope,key,...(page?{page}:{}),reset,value};
}
export function applyIconEdit(current:IconStudioSettings,edit:NonNullable<ReturnType<typeof parseIconForm>>):IconStudioSettings {
 const next=readStudio(current),theme=next[edit.scope];if(edit.key){const rules=edit.page?{...(theme.pages?.[edit.page]??{})}:theme.overrides;if(edit.reset||!Object.keys(edit.value).length)delete rules[edit.key];else rules[edit.key]=edit.value;if(edit.page){theme.pages={...theme.pages};if(Object.keys(rules).length)theme.pages[edit.page]=rules;else delete theme.pages[edit.page];}}
 else{const defaults=defaultTheme(edit.scope);next[edit.scope]={style:edit.value.style??defaults.style,motion:edit.value.motion??defaults.motion,...(edit.value.color?{color:edit.value.color}:{}),...(edit.value.hoverColor?{hoverColor:edit.value.hoverColor}:{}),...(edit.value.size?{size:edit.value.size}:{}),overrides:theme.overrides,...(theme.pages?{pages:theme.pages}:{})};}return next;
}
