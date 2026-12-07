const fs=require('node:fs');const path=require('node:path');const os=require('node:os');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const source=path.join(__dirname,'solar-picker-template.txt');
const edits=new Map();
function edit(file,fn){const p=path.join(root,file);const original=fs.readFileSync(p,'utf8');edits.set(p,{original,next:fn(original)});}
function replace(s,old,next,file){if(s.includes(next))return s;const at=s.indexOf(old);if(at<0||s.indexOf(old,at+old.length)>=0)throw Error('Unexpected source in '+file+'; no files changed.');return s.slice(0,at)+next+s.slice(at+old.length);}
try{
 const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));if(pkg.name!=='abdullah-naveed-site')throw Error('Select the Abdullah-Naveed-new repository root.');
 edit('scripts/generate-solar-icons.mjs',s=>{
  s=replace(s,"const bases=[...new Set([...Object.values(map),...extra])];", "const bases=[...new Set([...Object.values(map),...extra])]; // Retained for compatibility; full upstream catalogue is added below.",'generator');
  return replace(s,"for(const name of bases)for(const style of STYLES){", "for(const name of [...new Set([...bases,...Object.keys(data.icons).map(key=>key.replace(/-(bold-duotone|line-duotone|bold|linear|outline|broken)$/, ''))])])for(const style of STYLES){",'generator');
 });
 edit('lib/icon-studio-policy.ts',s=>replace(s,'const knownNames=new Set([...Object.values(iconMap),...extra]);','const knownNames=new Set([...Object.values(iconMap),...extra,...manifest.map(n=>n.replace(/-(bold-duotone|line-duotone|bold|linear|outline|broken)$/,\'\'))]);','studio policy'));
 edit('lib/smart-icons.ts',s=>{
  s=replace(s,'// Shared, deterministic icon catalogue. No API requests or AI tokens required.','// Shared, deterministic icon catalogue. No API requests or AI tokens required.\nimport { LIBRARY_NAMES } from "./icon-studio-policy";','smart icons');
  s=replace(s,'export type IconName = keyof typeof iconNames;',`export type IconName = keyof typeof iconNames;
const localSolarNames=new Set(LIBRARY_NAMES);
export const manualIconOptions:string[]=[...Object.keys(iconNames),...LIBRARY_NAMES.map(n=>'solar:'+n)];
export function isManualIconName(v:unknown):v is string {return isIconName(v)||(typeof v==='string'&&v.startsWith('solar:')&&localSolarNames.has(v.slice(6)));}`,'smart icons');
  return replace(s,'iconName: isIconName(d.iconName) ? d.iconName : undefined','iconName: isManualIconName(d.iconName) ? d.iconName : undefined','smart icons');
 });
 edit('lib/admin-collections.ts',s=>{
  s=replace(s,'import { iconCollections, iconNames } from "./smart-icons";','import { iconCollections, manualIconOptions } from "./smart-icons";','admin collections');
  return replace(s,'options:Object.keys(iconNames)','options:manualIconOptions','admin collections');
 });
 edit('components/icons/SmartIcon.tsx',s=>{
  s=replace(s,'import {resolveIcon,type IconContext,type IconName,type SmartIconFields}', 'import {resolveIcon,isManualIconName,type IconContext,type IconName,type SmartIconFields}','SmartIcon');
  s=replace(s,'import {resolveStudioIcon,type IconKey}', 'import {assetFor,resolveStudioIcon,type IconKey,type IconStyle}','SmartIcon');
  if(!s.includes('const direct=fields.iconMode')) s=replace(s,' const custom=url&&!(theme.overrides[key]?.name&&resolveStudioIcon(theme,key).asset)?url:undefined;',` const direct=fields.iconMode==='manual'&&isManualIconName(fields.iconName)&&fields.iconName.startsWith('solar:')?fields.iconName.slice(6):null;
 // Record-level manual artwork takes precedence over semantic artwork replacements.
 // Theme color, hover, size and motion still apply. In legacy mode fall back to the existing semantic icon.
 const styles:IconStyle[]=[theme.style,'bold-duotone','line-duotone','bold','linear','outline','broken'];
 const directAsset=direct&&theme.style!=='legacy'?styles.map(style=>assetFor(direct,style)).find(Boolean):null;
 if(directAsset){const choice={asset:directAsset,color:theme.color,size:theme.size,motion:theme.motion,...(theme.hoverColor?{hoverColor:theme.hoverColor}:{})};const appearance=iconAppearance(choice);const dimension=choice.size??size;return <span className={\`inline-flex shrink-0 items-center justify-center \${className}\`} aria-hidden="true"><svg viewBox="0 0 24 24" width={dimension} height={dimension} fill="currentColor" {...appearance} focusable="false" data-solar-icon={directAsset}><use href={\`/solar-icons/\${directAsset}.svg#icon\`} width="24" height="24"/></svg></span>;}
 const custom=url&&!(theme.overrides[key]?.name&&resolveStudioIcon(theme,key).asset)?url:undefined;`,'SmartIcon');
  s=replace(s,"import {iconAppearance} from './icon-appearance';", "import {iconAppearance} from './icon-appearance';\nimport {ReliableSolarIcon} from './ReliableSolarIcon';",'SmartIcon reliable artwork');
  s=replace(s,'<svg viewBox="0 0 24 24" width={dimension} height={dimension} fill="currentColor" {...appearance} focusable="false" data-solar-icon={directAsset}><use href={`/solar-icons/${directAsset}.svg#icon`} width="24" height="24"/></svg>', '<ReliableSolarIcon asset={directAsset} width={dimension} height={dimension} {...appearance} focusable="false" aria-hidden="true" fallback={<Icon size={24} aria-hidden="true" style={{color:"inherit"}}/>}/>','SmartIcon reliable manual artwork');
  return s;
 });
 edit('components/icons/FilledIcons.tsx',s=>{
  s=replace(s,"import {iconAppearance} from './icon-appearance';", "import {iconAppearance} from './icon-appearance';\nimport {ReliableSolarIcon} from './ReliableSolarIcon';",'FilledIcons reliable import');
  return replace(s,'return <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={dimension} height={dimension} fill="currentColor" {...appearance} focusable={props.focusable??\'false\'} aria-hidden={props[\'aria-hidden\']??(title||props[\'aria-label\']?undefined:true)} data-solar-icon={choice.asset} data-studio-icon={key}>{title&&<title>{title}</title>}<use href={`/solar-icons/${choice.asset}.svg#icon`} width="24" height="24"/></svg>;', 'return <ReliableSolarIcon {...props} asset={choice.asset} width={dimension} height={dimension} {...appearance} focusable={props.focusable??\'false\'} aria-hidden={props[\'aria-hidden\']??(title||props[\'aria-label\']?undefined:true)} data-studio-icon={key} label={title} fallback={<Fallback size={24} aria-hidden="true" focusable="false"/>}/>;','FilledIcons reliable renderer');
 });
 edit('components/admin/SmartIconPicker.tsx' ,s=>{if(!s.includes('export function SmartIconPicker(')||!s.includes('name="iconName"'))throw Error('Unexpected SmartIconPicker version.');return fs.readFileSync(source,'utf8');});
 const changes=[...edits].filter(([,v])=>v.original!==v.next);if(!changes.length){console.log('Solar library hotfix: already applied.');process.exit(0);}
 const backup=fs.mkdtempSync(path.join(os.tmpdir(),'solar-library-backup-'));
 for(const [p,v] of changes){const b=path.join(backup,path.relative(root,p));fs.mkdirSync(path.dirname(b),{recursive:true});fs.writeFileSync(b,v.original);}
 for(const [p,v] of changes)fs.writeFileSync(p,v.next);
 console.log('Solar library hotfix: updated '+changes.length+' source files. Backup outside project: '+backup);
}catch(e){console.error(e.message);process.exitCode=1;}
