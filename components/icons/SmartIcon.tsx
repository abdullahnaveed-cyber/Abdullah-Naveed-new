"use client";
import {useId} from 'react';
import * as Glyphs from '@/components/icons/FilledIcons';
import {resolveIcon,isManualIconName,type IconContext,type IconName,type SmartIconFields} from '@/lib/smart-icons';
import {assetFor,resolveStudioIcon,type IconKey,type IconStyle} from '@/lib/icon-studio-policy';
import {useIconTheme} from './IconStudioProvider';
import {iconAppearance} from './icon-appearance';
import {ReliableSolarIcon} from './ReliableSolarIcon';
const keys:Record<IconName,IconKey & keyof typeof Glyphs>={target:'Target',bot:'Bot',workflow:'Workflow',shopping:'ShoppingBag',palette:'Palette',film:'Film',code:'Code',megaphone:'Megaphone',search:'Search',chart:'LineChart',briefcase:'Briefcase',education:'GraduationCap',book:'BookOpen',users:'Users',award:'Award',trophy:'Trophy',calendar:'CalendarDays',presentation:'Presentation',globe:'Globe',clock:'Clock',rocket:'Rocket',layers:'Layers',package:'Package',calculator:'Calculator',receipt:'Receipt',handshake:'Handshake',checklist:'ClipboardCheck',mouse:'MousePointerClick',eye:'Eye',sparkles:'Sparkles',mail:'Mail',phone:'Phone',location:'MapPin',question:'MessageCircleQuestion'};
function TintedImage({src,size,iconKey}:{src:string;size:number;iconKey:IconKey}){
 const id=`smart-icon-${useId().replace(/[^\w-]/g,'')}`;const choice=resolveStudioIcon(useIconTheme(),iconKey);const dimension=choice.size??size;const appearance=iconAppearance(choice,undefined,undefined,'relative inline-flex shrink-0');
 return <span className={appearance.className} aria-hidden="true" data-studio-icon={iconKey} style={{...appearance.style,width:dimension,height:dimension}}>
  <svg width="0" height="0" className="absolute pointer-events-none" focusable="false"><defs><filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 0 1" result="ink"/><feComposite in="ink" in2="SourceAlpha" operator="in" result="mask"/><feFlood floodColor="currentColor" result="theme"/><feComposite in="theme" in2="mask" operator="in"/></filter></defs></svg>
  <img decoding="async" loading="lazy" src={src} alt="" width={dimension} height={dimension} className="h-full w-full object-contain" style={{filter:`url("#${id}")`}}/>
 </span>;
}
export function SmartIcon({title,context='service',secondary='',fields={},legacyUrl,size=24,className=''}:{title:string;context?:IconContext;secondary?:string;fields?:SmartIconFields;legacyUrl?:string|null;size?:number;className?:string}){
 const {name,url}=resolveIcon(fields,title,context,secondary,legacyUrl);const key=keys[name];const Icon=Glyphs[key];const theme=useIconTheme();
 const direct=fields.iconMode==='manual'&&isManualIconName(fields.iconName)&&fields.iconName.startsWith('solar:')?fields.iconName.slice(6):null;
 // Record-level manual artwork takes precedence over semantic artwork replacements.
 // Theme color, hover, size and motion still apply. In legacy mode fall back to the existing semantic icon.
 const styles:IconStyle[]=[theme.style,'bold-duotone','line-duotone','bold','linear','outline','broken'];
 const directAsset=direct&&theme.style!=='legacy'?styles.map(style=>assetFor(direct,style)).find(Boolean):null;
 if(directAsset){const choice={asset:directAsset,color:theme.color,size:theme.size,motion:theme.motion,...(theme.hoverColor?{hoverColor:theme.hoverColor}:{})};const appearance=iconAppearance(choice);const dimension=choice.size??size;return <span className={`inline-flex shrink-0 items-center justify-center ${className}`} aria-hidden="true"><ReliableSolarIcon asset={directAsset} width={dimension} height={dimension} {...appearance} focusable="false" aria-hidden="true" fallback={<Icon size={24} aria-hidden="true" style={{color:"inherit"}}/>}/></span>;}
 const custom=url&&!(theme.overrides[key]?.name&&resolveStudioIcon(theme,key).asset)?url:undefined;
 return <span className={`inline-flex shrink-0 items-center justify-center ${className}`} aria-hidden="true">{custom?<TintedImage src={custom} size={size} iconKey={key}/>:<Icon size={size} focusable="false"/>}</span>;
}
