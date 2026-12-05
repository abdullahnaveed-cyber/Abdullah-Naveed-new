// Shared explicit fixtures for page-level rendering tests. These are not provider integration tests.
const fs=require('node:fs'),ts=require('typescript'),path=require('node:path');
function loadCopy(file, deps={}) {
 const m={exports:{}};
 new Function('require','module','exports',ts.transpileModule(fs.readFileSync(path.join(__dirname,'../lib',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(id=>{if(Object.hasOwn(deps,id))return deps[id];throw Error('Unexpected copy import '+id);},m,m.exports);
 return m.exports;
}
const advisory=loadCopy('consulting-copy.ts');
const copy=loadCopy('site-copy.ts',{'./consulting-copy':advisory}).COPY_DEFAULTS;
module.exports={
 '@/lib/consulting-copy':advisory,
 '@/lib/social-icon-store':{readSocialIcons:async()=>({})},
 '@/components/edit/SiteText':{SiteText:({name})=>copy[name]??'',useSiteCopy:()=>copy},
 '@/components/seo/PublicGeoSection':{PublicGeoSection:()=>null},
 '@/lib/public-entity':{getPublicEntity:async()=>({alternateName:"",profiles:[],areas:[]})},
 '@/lib/page-seo':{buildPageMetadata:async (key,opts={})=>({path:'/'+key,alternates:{canonical:opts.path||'/'+key},...opts}),pageNoindex:async()=>false},
 '@/components/ui/CountUp':{CountUp:({value})=>value},
 '@/components/sections/TestimonialVideo':{__esModule:true,default:()=>null},
 '@/components/training/EnrollmentForm':{EnrollmentForm:()=>null},
 '@/components/appointments/AppointmentForm':{AppointmentForm:()=>null},
 '@/lib/appointments':{getPublicAppointmentSchedule:async()=>({enabled:false})},
 '@/lib/integrations':{getIntegrationOptions:async()=>({enabled:{}})},
};
