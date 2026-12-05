import iconMap from './solar-icon-map.json';
import manifest from './solar-manifest.json';
import extra from './solar-extra-icons.json';
export const ICON_MAP=iconMap;
export type IconKey=keyof typeof ICON_MAP;
export type IconScope='public'|'admin';
export const ICON_KEYS=Object.keys(ICON_MAP) as IconKey[];
export const ICON_STYLES=['bold-duotone','line-duotone','bold','linear','outline','broken','legacy'] as const;
export type IconStyle=typeof ICON_STYLES[number];
export const ICON_MOTIONS=['none','lift','scale'] as const;
export type IconMotion=typeof ICON_MOTIONS[number];
export type IconOverride={name?:string;style?:IconStyle;color?:string;size?:number;motion?:IconMotion};
export type IconTheme={style:IconStyle;color?:string;size?:number;motion:IconMotion;overrides:Partial<Record<IconKey,IconOverride>>};
export type IconStudioSettings=Record<IconScope,IconTheme>;
const available=new Set(manifest);
const knownNames=new Set([...Object.values(ICON_MAP),...extra]);
export const ASSET_NAMES=manifest.slice().sort();
export const LIBRARY_NAMES=[...new Set(manifest.map(n=>n.replace(/-(bold-duotone|line-duotone|bold|linear|outline|broken)$/,'')))].sort();
export const defaultTheme=(scope:IconScope):IconTheme=>({style:scope==='public'?'bold-duotone':'line-duotone',motion:'none',overrides:{}});
export const defaultStudio=():IconStudioSettings=>({public:defaultTheme('public'),admin:defaultTheme('admin')});
const isObject=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export const isScope=(v:unknown):v is IconScope=>v==='public'||v==='admin';
export const isIconKey=(v:unknown):v is IconKey=>typeof v==='string'&&Object.hasOwn(ICON_MAP,v);
export const isStyle=(v:unknown):v is IconStyle=>typeof v==='string'&&(ICON_STYLES as readonly string[]).includes(v);
export const isMotion=(v:unknown):v is IconMotion=>typeof v==='string'&&(ICON_MOTIONS as readonly string[]).includes(v);
export const isColor=(v:unknown):v is string=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v);
export const isSize=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=12&&v<=48;
export const isName=(v:unknown):v is string=>typeof v==='string'&&v.length<=80&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)&&knownNames.has(v);
function cleanOverride(raw:unknown):IconOverride{if(!isObject(raw))return {};const out:IconOverride={};if(isName(raw.name))out.name=raw.name;if(isStyle(raw.style))out.style=raw.style;if(isColor(raw.color))out.color=raw.color;if(isSize(raw.size))out.size=raw.size;if(isMotion(raw.motion))out.motion=raw.motion;return out;}
export function readStudio(raw:unknown):IconStudioSettings{const result=defaultStudio();if(!isObject(raw))return result;for(const scope of ['public','admin'] as const){const part=raw[scope];if(!isObject(part))continue;const theme=result[scope];if(isStyle(part.style))theme.style=part.style;if(isColor(part.color))theme.color=part.color;if(isSize(part.size))theme.size=part.size;if(isMotion(part.motion))theme.motion=part.motion;if(isObject(part.overrides))for(const key of ICON_KEYS){const rule=cleanOverride(part.overrides[key]);if(Object.keys(rule).length)theme.overrides[key]=rule;}}return result;}
export function assetFor(name:string,style:IconStyle):string|null{const id=`${name}-${style}`;return style!=='legacy'&&available.has(id)?id:null;}
export function resolveStudioIcon(theme:IconTheme,key:IconKey){const rule=theme.overrides[key]??{};const style=rule.style??theme.style;return {asset:assetFor(rule.name??ICON_MAP[key],style),color:rule.color??theme.color,size:rule.size??theme.size,motion:rule.motion??theme.motion};}
// Reject invalid fields, rather than silently saving a different preference.
export function parseIconForm(form:FormData):{scope:IconScope;key:IconKey|null;reset:boolean;value:IconOverride}|null{
 const scope=form.get('scope'),target=form.get('key');if(!isScope(scope)||!(target==='global'||isIconKey(target)))return null;
 const reset=form.get('reset')==='1';const key=target==='global'?null:target;if(reset)return {scope,key,reset,value:{}};
 const name=form.get('name'),style=form.get('style'),color=form.get('color'),size=form.get('size'),motion=form.get('motion');
 if((key&&name!==''&&!isName(name))||(!key&&name!==null&&name!==''))return null;
 if(style!==''&&!isStyle(style)||!key&&!isStyle(style))return null;
 if(color!==''&&!isColor(color))return null;
 if(size!==''&&(typeof size!=='string'||!/^\d{2}$/.test(size)||!isSize(Number(size))))return null;
 if(motion!==''&&!isMotion(motion)||!key&&!isMotion(motion))return null;
 const value:IconOverride={};if(key&&isName(name))value.name=name;if(isStyle(style))value.style=style;if(isColor(color))value.color=color;if(size!=='')value.size=Number(size);if(isMotion(motion))value.motion=motion;
 return {scope,key,reset,value};
}
export function applyIconEdit(current:IconStudioSettings,edit:NonNullable<ReturnType<typeof parseIconForm>>):IconStudioSettings{
 const next=readStudio(current),theme=next[edit.scope];if(edit.key){if(edit.reset||!Object.keys(edit.value).length)delete theme.overrides[edit.key];else theme.overrides[edit.key]=edit.value;}else{const defaults=defaultTheme(edit.scope);next[edit.scope]={style:edit.value.style??defaults.style,motion:edit.value.motion??defaults.motion,...(edit.value.color?{color:edit.value.color}:{}),...(edit.value.size?{size:edit.value.size}:{}),overrides:theme.overrides};}return next;
}
